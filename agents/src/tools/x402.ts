/**
 * x402 on Hedera testnet: a pay-per-request risk report.
 * Seller: the agent server's GET /x402/risk, paid in HBAR to the L+R treasury account.
 * Buyer: Selene, from her own Hedera account, before she reviews a proposal.
 * Settlement goes through the public facilitator (https://x402.org/facilitator), which pays the fee.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { x402HTTPResourceServer, type HTTPAdapter } from "@x402/core/http";
import { x402Client } from "@x402/core/client";
import { x402HTTPClient } from "@x402/core/http";
import { createClientHederaSigner, PrivateKey } from "@x402/hedera";
import { ExactHederaScheme as ServerScheme } from "@x402/hedera/exact/server";
import { ExactHederaScheme as ClientScheme } from "@x402/hedera/exact/client";

export const X402_NETWORK = "hedera:testnet";
export const X402_FACILITATOR = process.env.X402_FACILITATOR_URL ?? "https://x402.org/facilitator";
export const RISK_PRICE_TINYBARS = "1000000"; // 0.01 HBAR per report
export const RISK_ROUTE = "GET /x402/risk";

let paywall: x402HTTPResourceServer | null = null;

export async function initPaywall(): Promise<x402HTTPResourceServer> {
  if (paywall) return paywall;
  const payTo = process.env.HEDERA_ACCOUNT_ID;
  if (!payTo) throw new Error("HEDERA_ACCOUNT_ID not set (x402 payTo)");
  const resourceServer = new x402ResourceServer(new HTTPFacilitatorClient({ url: X402_FACILITATOR }))
    .register(X402_NETWORK, new ServerScheme());
  const server = new x402HTTPResourceServer(resourceServer, {
    [RISK_ROUTE]: {
      accepts: {
        scheme: "exact",
        network: X402_NETWORK,
        payTo,
        price: { asset: "0.0.0", amount: RISK_PRICE_TINYBARS },
        maxTimeoutSeconds: 120,
      },
      description: "L+R risk report: multi-source HBAR price, spread, USDC peg and Bonzo health factor",
      mimeType: "application/json",
    },
  });
  await server.initialize();
  paywall = server;
  return server;
}

function adapter(req: IncomingMessage, url: URL): HTTPAdapter {
  return {
    getHeader: (name) => {
      const v = req.headers[name.toLowerCase()];
      return Array.isArray(v) ? v[0] : v;
    },
    getMethod: () => req.method ?? "GET",
    getPath: () => url.pathname,
    getUrl: () => url.toString(),
    getAcceptHeader: () => String(req.headers.accept ?? "application/json"),
    getUserAgent: () => String(req.headers["user-agent"] ?? ""),
    getQueryParams: () => Object.fromEntries(url.searchParams.entries()),
    getQueryParam: (n) => url.searchParams.get(n) ?? undefined,
  };
}

/** Serves a paid route: 402 with requirements if unpaid, otherwise verify → produce → settle. */
export async function servePaid(
  req: IncomingMessage, res: ServerResponse, url: URL, produce: () => Promise<unknown>,
): Promise<void> {
  const server = await initPaywall();
  const a = adapter(req, url);
  const ctx = {
    adapter: a,
    path: url.pathname,
    method: req.method ?? "GET",
    paymentHeader: a.getHeader("payment-signature") ?? a.getHeader("x-payment"),
  };
  const result = await server.processHTTPRequest(ctx);
  if (result.type === "payment-error") {
    res.writeHead(result.response.status, { "Content-Type": "application/json", ...result.response.headers });
    res.end(typeof result.response.body === "string" ? result.response.body : JSON.stringify(result.response.body ?? {}));
    return;
  }
  const body = await produce();
  if (result.type === "no-payment-required") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
    return;
  }
  const buf = Buffer.from(JSON.stringify(body));
  const settled = await server.processSettlement(
    result.paymentPayload, result.paymentRequirements, result.declaredExtensions,
    { request: ctx, responseBody: buf }, undefined, result.beforeHandlerSettlement,
  );
  if (!settled.success) {
    res.writeHead(settled.response.status, { "Content-Type": "application/json", ...settled.response.headers });
    res.end(JSON.stringify(settled.response.body ?? { error: settled.errorReason }));
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json", ...settled.headers });
  res.end(buf);
}

// ── Buyer side (Selene) ────────────────────────────────────────────────────────

let buyer: x402HTTPClient | null = null;
function seleneClient(): x402HTTPClient {
  if (buyer) return buyer;
  const id = process.env.SELENE_ACCOUNT_ID, pk = process.env.SELENE_PK;
  if (!id || !pk) throw new Error("SELENE_ACCOUNT_ID / SELENE_PK not set (run src/scripts/setup_selene_account.ts)");
  const signer = createClientHederaSigner(id, PrivateKey.fromStringECDSA(pk), { network: X402_NETWORK });
  const core = x402Client.fromConfig({
    schemes: [{ network: X402_NETWORK, client: new ClientScheme(signer) }],
    // Only HBAR on Hedera testnet, at most 0.05 HBAR per request.
    spendControls: { allowedAssets: [{ network: X402_NETWORK, asset: "0.0.0", maxAmountPerPayment: "5000000" }] },
  });
  buyer = new x402HTTPClient(core);
  return buyer;
}

export type PaidReport<T> = { data: T; paid: boolean; transaction?: string; payer?: string; amountTinybars?: string };

/** Fetches an x402-gated resource, paying from Selene's account when the server asks for it. */
export async function buyWithX402<T = unknown>(url: string): Promise<PaidReport<T>> {
  const first = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (first.status !== 402) return { data: (await first.json()) as T, paid: false };
  const client = seleneClient();
  const required = client.getPaymentRequiredResponse((n) => first.headers.get(n), await first.json().catch(() => ({})));
  const payload = await client.createPaymentPayload(required);
  const paid = await fetch(url, { headers: client.encodePaymentSignatureHeader(payload), signal: AbortSignal.timeout(60_000) });
  if (!paid.ok) throw new Error(`x402 payment rejected: ${paid.status} ${await paid.text()}`);
  const settle = client.getPaymentSettleResponse((n) => paid.headers.get(n));
  return {
    data: (await paid.json()) as T,
    paid: true,
    transaction: settle?.transaction,
    payer: settle?.payer,
    amountTinybars: RISK_PRICE_TINYBARS,
  };
}
