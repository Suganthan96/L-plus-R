/** Deploys TachiAuditLog on Tachi signet and saves its address as "audit" in src/tachi/deployment.json. */
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import type { Hex } from "viem";
import { sendTachi, tachiBalanceSats } from "../tachi/client.js";

const DEPLOYMENT = new URL("../tachi/deployment.json", import.meta.url);
const dep = JSON.parse(readFileSync(DEPLOYMENT, "utf8"));
if (dep.audit) { console.log("TachiAuditLog already deployed:", dep.audit); process.exit(0); }
const art = JSON.parse(readFileSync(new URL("../../../contracts/out/TachiAuditLog.sol/TachiAuditLog.json", import.meta.url), "utf8"));
const before = await tachiBalanceSats();
const r = await sendTachi({ initCode: art.bytecode.object as Hex });
if (r.status !== 1 || !r.contractAddress) throw new Error(`deploy failed: ${r.error} ${r.link}`);
dep.audit = r.contractAddress.toLowerCase();
writeFileSync(DEPLOYMENT, JSON.stringify(dep, null, 2) + "\n");
console.log(`TachiAuditLog ${dep.audit} (${r.link}); sats ${before} -> ${await tachiBalanceSats()}`);
