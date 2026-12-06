/**
 * Tachi (Bitcoin signet EVM) client for L+R, following https://docs.tachibtc.com/evm.
 * Gas is paid in sats from the key's VTXOs; transactions are signed with BIP-340 Schnorr.
 * The key is the same secp256k1 key as the Hedera owner; on Tachi its EVM address is derived
 * from the x-only public key.
 */
import { schnorr } from "@noble/curves/secp256k1.js";
import {
  TachiClient, buildDeployTx, buildCallTx, signEVMTx, evmTxHash, maxGasFeeSats, evmAddressFromPubKey,
} from "@tachibtc/tachi-sdk-ts";
import { decodeFunctionResult, encodeFunctionData, type Abi, type Hex } from "viem";

export const TACHI_RPC = process.env.TACHI_RPC ?? "https://rpc-signet.tachibtc.com";
export const TACHI_EXPLORER = "https://signet.tachibtcscan.com";
export const TACHI_CHAIN_ID = 0x54434849;
const MAX_GAS = 1_000_000;

export const tachi = new TachiClient({ baseUrl: TACHI_RPC });

function key() {
  const pk = process.env.TACHI_PK ?? process.env.CALLIOPE_PK;
  if (!pk) throw new Error("TACHI_PK or CALLIOPE_PK not set");
  const sk = Uint8Array.from(Buffer.from(pk.replace(/^0x/, ""), "hex"));
  const pubKey = Buffer.from(schnorr.getPublicKey(sk)).toString("hex");
  return { sk, pubKey, address: evmAddressFromPubKey(pubKey) as Hex };
}

export const tachiIdentity = () => { const { pubKey, address } = key(); return { pubKey, address }; };

async function spendable(pubKey: string) {
  const { vtxos } = await tachi.getAddressVtxos(pubKey);
  const coins = vtxos.filter((v) => !v.spent && !v.locked);
  return { ids: coins.map((v) => v.id), total: coins.reduce((s, v) => s + BigInt(v.amount), 0n) };
}

async function waitForReceipt(hash: string) {
  for (let i = 0; i < 90; i++) {
    try { return await tachi.getEvmReceipt(hash); } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  throw new Error(`no Tachi receipt for ${hash} after 90s`);
}

export type TachiTxResult = {
  hash: string; link: string; status: number; gasUsed: number; feeSats?: number;
  contractAddress?: string; error?: string; logs: { address: string; topics: string[]; data: string }[];
};

/**
 * Simulate, pay gas from VTXOs, sign, broadcast and wait for the receipt.
 * expectRevert: send anyway with a fixed gas limit so a guard rejection is recorded on-chain.
 */
export async function sendTachi(
  build: { initCode: Hex } | { to: Hex; data: Hex },
  opts: { expectRevert?: boolean; gasLimit?: number } = {},
): Promise<TachiTxResult> {
  const { sk, pubKey, address } = key();
  const sim = await tachi.evmCall("initCode" in build ? { from: address, data: build.initCode } : { from: address, to: build.to, data: build.data });
  if (sim.status !== 1 && !opts.expectRevert) throw new Error(`Tachi simulation reverted: ${sim.error ?? sim.return_data}`);
  const gas = opts.gasLimit ?? Math.min(MAX_GAS, Math.ceil(Math.max(sim.gas_used, 21_000) * 1.25));
  const gasLimit = BigInt(gas);
  const { ids, total } = await spendable(pubKey);
  const fee = maxGasFeeSats({ gasLimit, gasPrice: 1n });
  if (total <= fee) throw new Error(`not enough sats: have ${total}, need > ${fee}`);
  const common = {
    inputs: ids, outputs: [{ owner: pubKey, amount: total - fee }], pubKey,
    nonce: await tachi.getEvmNonce(pubKey), gasLimit, gasPrice: 1n,
  };
  const tx = await signEVMTx(
    "initCode" in build ? buildDeployTx({ ...common, initCode: build.initCode }) : buildCallTx({ ...common, to: build.to, data: build.data }),
    (digest: Uint8Array) => schnorr.sign(digest, sk),
  );
  const sent = (await tachi.sendEvmTx(tx)) as { result?: { code: number; log: string } };
  if (sent.result && sent.result.code !== 0) throw new Error(`Tachi rejected broadcast: ${sent.result.log}`);
  const hash = await evmTxHash(tx);
  const r = await waitForReceipt(hash);
  const res: TachiTxResult = {
    hash, link: `${TACHI_EXPLORER}/tx/${hash}`, status: r.status, gasUsed: r.gas_used,
    feeSats: (r as { fee_sats?: number }).fee_sats, contractAddress: r.contract_address ?? undefined,
    error: r.error ?? undefined, logs: (r.logs ?? []) as TachiTxResult["logs"],
  };
  if (res.status !== 1 && !opts.expectRevert) throw new Error(`Tachi tx failed (${res.link}): ${res.error}`);
  return res;
}

export async function callTachi(to: Hex, abi: Abi, functionName: string, args: unknown[] = [], opts: { expectRevert?: boolean; gasLimit?: number } = {}) {
  return sendTachi({ to, data: encodeFunctionData({ abi, functionName, args }) }, opts);
}

export async function readTachi<T = unknown>(to: Hex, abi: Abi, functionName: string, args: unknown[] = []): Promise<T> {
  const { address } = key();
  const r = await tachi.evmCall({ from: address, to, data: encodeFunctionData({ abi, functionName, args }) });
  if (r.status !== 1) throw new Error(`Tachi read ${functionName} reverted: ${r.error ?? r.return_data}`);
  return decodeFunctionResult({ abi, functionName, data: r.return_data as Hex }) as T;
}

export async function tachiBalanceSats(): Promise<number> {
  const { pubKey } = key();
  const b = (await tachi.getBalance(pubKey)) as unknown as { available_sat: number };
  return b.available_sat;
}
