/**
 * Deploys the L+R Bitcoin side on Tachi signet and opens a real BTC-backed loan.
 *   tBTC + tUSD tokens, BtcPriceFeed (posted with the live BTC/USD median), BtcLoanVault, TachiGuard.
 * Resumable: addresses are saved to src/tachi/deployment.json after each step.
 *
 * Usage: cd agents && npx tsx src/scripts/deploy_tachi.ts
 */
import "dotenv/config";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { encodeDeployData, type Abi, type Hex } from "viem";
import { sendTachi, callTachi, readTachi, tachiIdentity, tachiBalanceSats } from "../tachi/client.js";
import { fetchBtcUsd } from "../tools/prices.js";

const OUT = new URL("../../../contracts/out/", import.meta.url);
const DEPLOYMENT = new URL("../tachi/deployment.json", import.meta.url);

function artifact(name: string): { abi: Abi; bytecode: Hex } {
  const j = JSON.parse(readFileSync(new URL(`${name}.sol/${name}.json`, OUT), "utf8"));
  return { abi: j.abi, bytecode: j.bytecode.object };
}

type Deployment = Record<string, string>;
const dep: Deployment = existsSync(DEPLOYMENT) ? JSON.parse(readFileSync(DEPLOYMENT, "utf8")) : {};
const save = () => writeFileSync(DEPLOYMENT, JSON.stringify(dep, null, 2) + "\n");

async function deploy(key: string, name: string, args: unknown[]) {
  if (dep[key]) { console.log(`${key}: already at ${dep[key]}`); return dep[key] as Hex; }
  const { abi, bytecode } = artifact(name);
  const r = await sendTachi({ initCode: encodeDeployData({ abi, bytecode, args }) });
  dep[key] = r.contractAddress!;
  dep[`${key}Tx`] = r.link;
  save();
  console.log(`${key}: ${r.contractAddress} (gas ${r.gasUsed}) ${r.link}`);
  return r.contractAddress as Hex;
}

async function step(key: string, fn: () => Promise<{ link: string }>) {
  if (dep[key]) { console.log(`${key}: done ${dep[key]}`); return; }
  const r = await fn();
  dep[key] = r.link; save();
  console.log(`${key}: ${r.link}`);
}

async function main() {
  const me = tachiIdentity().address;
  console.log(`Tachi account ${me}, ${await tachiBalanceSats()} sats available`);
  dep.account = me; save();

  const tok = artifact("TachiToken").abi;
  const tbtc = await deploy("tbtc", "TachiToken", ["Tachi BTC", "tBTC", 8]);
  const tusd = await deploy("tusd", "TachiToken", ["Tachi USD", "tUSD", 6]);
  const feed = await deploy("feed", "BtcPriceFeed", [me]);

  const btc = await fetchBtcUsd();
  const price8 = BigInt(Math.round(btc.price * 1e8));
  const label = `median(${btc.sources.map((s) => s.name).join(",")})`;
  const feedAbi = artifact("BtcPriceFeed").abi;
  const p = await callTachi(feed, feedAbi, "post", [price8, label]);
  console.log(`price posted: $${btc.price} ${label} ${p.link}`);

  const vault = await deploy("vault", "BtcLoanVault", [tbtc, tusd, feed]);
  const guard = await deploy("guard", "TachiGuard", [me, tusd, tbtc, vault, vault, { perActionCap: 50_000_000n, withoutHumanLimit: 5_000_000n, dailyCap: 200_000_000n, version: 1 }]);

  await step("liquidity", () => callTachi(tusd, tok, "mint", [vault, 1_000_000_000n]));     // 1,000 tUSD
  await step("guardFunds", () => callTachi(tusd, tok, "mint", [guard, 20_000_000n]));       // 20 tUSD for rescues
  await step("collateralMint", () => callTachi(tbtc, tok, "mint", [me, 100_000n]));          // 0.001 tBTC
  await step("collateralApprove", () => callTachi(tbtc, tok, "approve", [vault, 2n ** 255n]));

  const vaultAbi = artifact("BtcLoanVault").abi;
  await step("collateralDeposit", () => callTachi(vault, vaultAbi, "deposit", [tbtc, 50_000n, me, 0]));
  const collUsd = Number(await readTachi<bigint>(vault, vaultAbi, "btcToUsd", [50_000n])) / 1e6;
  const borrow = BigInt(Math.floor((collUsd * 0.8 / 1.2) * 1e6 / 1e4) * 1e4);              // target HF ≈ 1.2
  await step("borrow", () => callTachi(vault, vaultAbi, "borrow", [borrow]));

  const data = await readTachi<readonly bigint[]>(vault, vaultAbi, "getUserAccountData", [me]);
  console.log(`loan: collateral $${Number(data[0]) / 1e6}, debt $${Number(data[1]) / 1e6}, HF ${Number(data[5]) / 1e18}`);
  console.log(`sats left: ${await tachiBalanceSats()}`);
  console.log(JSON.stringify(dep, null, 2));
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
