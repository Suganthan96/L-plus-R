/**
 * ENSv2: make decision records real, owned subnames (e.g. 33.calliope.lpr.eth) so they appear in the ENS app.
 *
 *   npx tsx src/scripts/ens_subnames.ts --check            read-only: roles, subregistries, balance
 *   npx tsx src/scripts/ens_subnames.ts --setup            deploy a UserRegistry for calliope.lpr.eth and
 *                                                          selene.lpr.eth (official VerifiableFactory +
 *                                                          UserRegistryImpl) and attach it with setSubregistry
 *   npx tsx src/scripts/ens_subnames.ts --backfill 1 43    register decision numbers in both registries
 *
 * Records are unchanged: they already live in the Permissioned Resolver keyed by the full name; registering
 * the label (with that resolver) only gives each decision a registry entry the ENS app can show.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createWalletClient, encodeFunctionData, http, keccak256, namehash, parseEventLogs, toHex, type Abi, type Address, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { publicClient, ENS_USER_REG, ENS_RESOLVER, ROOT_NAME } from "../tools/ensRecords.js";

const REG_ABI = JSON.parse(readFileSync(new URL("../tools/abi/ensv2-user-registry.json", import.meta.url), "utf8")) as Abi;
const FACTORY_ABI = JSON.parse(readFileSync(new URL("../tools/abi/ensv2-verifiable-factory.json", import.meta.url), "utf8")) as Abi;
// Sepolia ENSv2 deployments (docs.ens.domains/learn/deployments)
const VERIFIABLE_FACTORY = "0xda70306c98e97ece36f997a21368e53298572991" as Address;
const USER_REGISTRY_IMPL = "0x0822d199699f0a9d378617817a1439663234a126" as Address;

const ROLE = { REGISTRAR: 1n << 0n, RENEW: 1n << 16n, SET_SUBREGISTRY: 1n << 20n, SET_RESOLVER: 1n << 24n };
// ENSv2 packs one role per 4-bit slot (and admin roles 128 bits higher): "all roles" is a 1 in every slot.
const ALL_ROLES = Array.from({ length: 64 }, (_, i) => 1n << BigInt(4 * i)).reduce((a, b) => a | b, 0n);
const PARENT_EXPIRY = 1798887456n; // lpr.eth expiry; subnames cannot outlive it
const AGENTS = ["calliope", "selene"] as const;

const account = privateKeyToAccount(process.env.CALLIOPE_PK as Hex);
const wallet = createWalletClient({ account, chain: sepolia, transport: http(process.env.SEPOLIA_RPC ?? "https://ethereum-sepolia-rpc.publicnode.com") });
const labelId = (label: string) => BigInt(keccak256(toHex(label)));
const read = <T>(address: Address, functionName: string, args: unknown[]) =>
  publicClient.readContract({ address, abi: REG_ABI, functionName, args } as never) as Promise<T>;

async function send(address: Address, abi: Abi, functionName: string, args: unknown[]) {
  const hash = await wallet.writeContract({ address, abi, functionName, args } as never);
  const r = await publicClient.waitForTransactionReceipt({ hash });
  if (r.status !== "success") throw new Error(`${functionName} reverted: ${hash}`);
  return r;
}

async function check() {
  console.log("owner", account.address, "balance", Number(await publicClient.getBalance({ address: account.address })) / 1e18, "ETH");
  for (const a of AGENTS) {
    const id = labelId(a);
    const [roles, sub] = await Promise.all([read<bigint>(ENS_USER_REG, "roles", [id, account.address]), read<Address>(ENS_USER_REG, "getSubregistry", [a])]);
    console.log(`${a}.${ROOT_NAME}: owner roles 0x${roles.toString(16)} | SET_SUBREGISTRY ${(roles & ROLE.SET_SUBREGISTRY) !== 0n} | subregistry ${sub}`);
  }
}

async function setup() {
  for (const a of AGENTS) {
    const existing = await read<Address>(ENS_USER_REG, "getSubregistry", [a]);
    if (existing !== "0x0000000000000000000000000000000000000000") { console.log(`${a}: subregistry already ${existing}`); continue; }
    const salt = BigInt(keccak256(toHex(`UserRegistry:${namehash(`${a}.${ROOT_NAME}`)}:0`)));
    const init = encodeFunctionData({ abi: REG_ABI, functionName: "initialize", args: [[{ account: account.address, roleBitmap: ALL_ROLES }]] } as never);
    const r = await send(VERIFIABLE_FACTORY, FACTORY_ABI, "deployProxy", [USER_REGISTRY_IMPL, salt, init]);
    const ev = parseEventLogs({ abi: FACTORY_ABI, logs: r.logs, eventName: "ProxyDeployed" })[0] as unknown as { args: { proxyAddress: Address } };
    const registry = ev.args.proxyAddress;
    console.log(`${a}: deployed UserRegistry ${registry} (tx ${r.transactionHash})`);
    const r2 = await send(ENS_USER_REG, REG_ABI, "setSubregistry", [labelId(a), registry]);
    console.log(`${a}: setSubregistry → ${registry} (tx ${r2.transactionHash})`);
  }
}

async function backfill(from: number, to: number) {
  for (const a of AGENTS) {
    const registry = await read<Address>(ENS_USER_REG, "getSubregistry", [a]);
    if (registry === "0x0000000000000000000000000000000000000000") throw new Error(`${a} has no subregistry: run --setup first`);
    for (let n = from; n <= to; n++) {
      const state = await read<{ status: number } | readonly unknown[]>(registry, "getState", [labelId(String(n))]).catch(() => null);
      const status = state && (Array.isArray(state) ? Number(state[0]) : Number((state as { status: number }).status));
      if (status === 2) { console.log(`${n}.${a}: already registered`); continue; }
      const r = await send(registry, REG_ABI, "register", [String(n), account.address, "0x0000000000000000000000000000000000000000", ENS_RESOLVER, ROLE.SET_RESOLVER | ROLE.RENEW, PARENT_EXPIRY]);
      console.log(`${n}.${a}.${ROOT_NAME}: registered (tx ${r.transactionHash})`);
    }
  }
}

const argv = process.argv.slice(2);
if (argv.includes("--check")) await check();
else if (argv.includes("--setup")) { await setup(); await check(); }
else if (argv.includes("--backfill")) { const i = argv.indexOf("--backfill"); await backfill(Number(argv[i + 1]), Number(argv[i + 2])); }
else console.log("usage: --check | --setup | --backfill FROM TO");
