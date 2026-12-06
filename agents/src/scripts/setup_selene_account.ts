/**
 * Creates Selene's Hedera testnet account (ECDSA, from SELENE_PK) and funds it from the
 * owner account, so she can pay for x402 data herself. Writes SELENE_ACCOUNT_ID to .env.
 * Idempotent: does nothing if SELENE_ACCOUNT_ID is already set.
 *
 * Usage: cd agents && npx tsx src/scripts/setup_selene_account.ts
 */
import "dotenv/config";
import { appendFileSync } from "node:fs";
import { AccountCreateTransaction, AccountId, Client, Hbar, PrivateKey } from "@hiero-ledger/sdk";

async function main() {
  if (process.env.SELENE_ACCOUNT_ID) {
    console.log(`SELENE_ACCOUNT_ID already set: ${process.env.SELENE_ACCOUNT_ID}`);
    return;
  }
  const { HEDERA_ACCOUNT_ID, HEDERA_PRIVATE_KEY, SELENE_PK } = process.env;
  if (!HEDERA_ACCOUNT_ID || !HEDERA_PRIVATE_KEY || !SELENE_PK) throw new Error("HEDERA_ACCOUNT_ID, HEDERA_PRIVATE_KEY and SELENE_PK must be set");

  const client = Client.forTestnet().setOperator(AccountId.fromString(HEDERA_ACCOUNT_ID), PrivateKey.fromStringECDSA(HEDERA_PRIVATE_KEY));
  const seleneKey = PrivateKey.fromStringECDSA(SELENE_PK);

  const tx = await new AccountCreateTransaction()
    .setECDSAKeyWithAlias(seleneKey)
    .setInitialBalance(new Hbar(10))
    .setAccountMemo("L+R Selene (guardian agent)")
    .execute(client);
  const receipt = await tx.getReceipt(client);
  const accountId = receipt.accountId!.toString();
  appendFileSync(new URL("../../.env", import.meta.url), `SELENE_ACCOUNT_ID=${accountId}\n`);
  console.log(`Selene account ${accountId} (EVM ${seleneKey.publicKey.toEvmAddress()}) funded with 10 HBAR; tx ${tx.transactionId}`);
  client.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
