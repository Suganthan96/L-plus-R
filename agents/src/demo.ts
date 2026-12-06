/**
 * Demo trigger: puts the user's REAL loan near liquidation with a real borrow on the L+R vault,
 * tops up the guard so it can pay a rescue, and hands back the tx hashes. Nothing is simulated.
 */
import { createWalletClient, http, parseAbi, type Address, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { GUARDIAN_GUARD, LENDING_VAULT, RPC_URL, USDC } from "./config.js";
import { guardClient, hedera } from "./tools/guardian.js";

const VAULT = parseAbi([
  "function getUserAccountData(address) view returns (uint256,uint256,uint256,uint256,uint256,uint256)",
  "function availableLiquidity() view returns (uint256)",
  "function supplyLiquidity(uint256)",
  "function borrow(uint256)",
]);
const ERC20 = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
  "function transfer(address,uint256) returns (bool)",
]);
const GUARD_TARGET = 9_000_000n; // the guard keeps 9 USDC so it can pay a rescue above the $5 no-human limit

export async function createDanger() {
  const owner = process.env.OWNER_ADDRESS as Address;
  const account = privateKeyToAccount(process.env.CALLIOPE_PK as Hex);
  const wallet = createWalletClient({ account, chain: hedera, transport: http(RPC_URL) });
  const read = <T>(address: string, abi: typeof VAULT | typeof ERC20, functionName: string, args: unknown[] = []) =>
    guardClient.readContract({ address: address as Address, abi, functionName, args } as never) as Promise<T>;
  const send = async (address: string, abi: typeof VAULT | typeof ERC20, functionName: string, args: unknown[]) => {
    const hash = await wallet.writeContract({ address: address as Address, abi, functionName, args, gas: 1_000_000n } as never);
    const r = await guardClient.waitForTransactionReceipt({ hash, timeout: 30_000 });
    if (r.status !== "success") throw new Error(`${functionName} reverted: ${hash}`);
    return { step: functionName, hash };
  };
  const txs: { step: string; hash: string }[] = [];

  const acct = await read<readonly bigint[]>(LENDING_VAULT, VAULT, "getUserAccountData", [owner]);
  // Borrow 98% of what is still allowed: HF lands just above liquidation (~1.07 with 75% LTV / 80% threshold).
  const borrowAmt = (acct[2] * 98n) / 100n;
  if (borrowAmt >= 100_000n) {
    const liquidity = await read<bigint>(LENDING_VAULT, VAULT, "availableLiquidity");
    if (liquidity < borrowAmt) {
      const need = borrowAmt - liquidity;
      txs.push(await send(USDC, ERC20, "approve", [LENDING_VAULT, need]));
      txs.push(await send(LENDING_VAULT, VAULT, "supplyLiquidity", [need]));
    }
    txs.push(await send(LENDING_VAULT, VAULT, "borrow", [borrowAmt]));
  }

  const guardBal = await read<bigint>(USDC, ERC20, "balanceOf", [GUARDIAN_GUARD]);
  if (guardBal < GUARD_TARGET) {
    const ownerBal = await read<bigint>(USDC, ERC20, "balanceOf", [owner]);
    const topUp = GUARD_TARGET - guardBal < ownerBal ? GUARD_TARGET - guardBal : ownerBal;
    if (topUp > 0n) txs.push(await send(USDC, ERC20, "transfer", [GUARDIAN_GUARD, topUp]));
  }

  const after = await read<readonly bigint[]>(LENDING_VAULT, VAULT, "getUserAccountData", [owner]);
  return {
    healthFactor: Number(after[5]) / 1e18,
    debtUSD: Number(after[1]) / 1e6,
    collateralUSD: Number(after[0]) / 1e6,
    guardUSDC: Number(await read<bigint>(USDC, ERC20, "balanceOf", [GUARDIAN_GUARD])) / 1e6,
    borrowed: Number(borrowAmt >= 100_000n ? borrowAmt : 0n) / 1e6,
    txs,
  };
}
