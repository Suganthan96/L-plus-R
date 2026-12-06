/**
 * Registers a device key (shown on the PWA /approve screen) on GuardianGuard (Hedera); with --tachi
 * also on TachiGuard. Owner only.
 * Usage: cd agents && npx tsx src/scripts/add_device_key.ts 0xDeviceAddress [--tachi]
 */
import "dotenv/config";
import { createWalletClient, http, parseAbi, isAddress, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { GUARDIAN_GUARD, RPC_URL } from "../config.js";
import { guardClient, hedera, isRegisteredDevice } from "../tools/guardian.js";
import { TACHI, isTachiDevice } from "../tachi/loan.js";
import { callTachi } from "../tachi/client.js";

async function main() {
  const key = process.argv[2];
  if (!key || !isAddress(key)) throw new Error("usage: add_device_key.ts 0xDeviceAddress");

  if (await isRegisteredDevice(key)) console.log(`Hedera: ${key} already registered on GuardianGuard`);
  else {
    const account = privateKeyToAccount(process.env.CALLIOPE_PK as Hex);
    const wallet = createWalletClient({ account, chain: hedera, transport: http(RPC_URL) });
    const hash = await wallet.writeContract({
      address: GUARDIAN_GUARD as Hex, abi: parseAbi(["function addDeviceKey(address key)"]), functionName: "addDeviceKey", args: [key],
    });
    const receipt = await guardClient.waitForTransactionReceipt({ hash });
    console.log(`Hedera: addDeviceKey ${receipt.status} — https://hashscan.io/testnet/transaction/${hash}`);
  }

  if (!process.argv.includes("--tachi")) return;
  if (await isTachiDevice(key as Hex)) console.log(`Tachi: ${key} already registered on TachiGuard`);
  else {
    const r = await callTachi(TACHI.guard, parseAbi(["function addDeviceKey(address)"]), "addDeviceKey", [key]);
    console.log(`Tachi: addDeviceKey ${r.status === 1 ? "success" : "failed"} — ${r.link}`);
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
