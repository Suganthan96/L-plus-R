import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { HCS_TOPIC_ID } from "../config.js";

export const logToHCS = createTool({
  id: "logToHCS",
  description: "Append an immutable audit entry to Hedera Consensus Service. Called after every Calliope proposal, Selene verdict, and execution.",
  inputSchema: z.object({
    level:   z.enum(["INFO", "WARN", "ACTION", "VETO", "ERROR"]),
    event:   z.string(),
    details: z.string().describe("JSON-encoded extra data"),
  }),
  outputSchema: z.object({
    sequenceNumber: z.number().optional(),
    skipped:        z.boolean(),
    reason:         z.string().optional(),
  }),
  execute: async (ctx) => {
    const { level, event, details } = ctx.context;

    if (!HCS_TOPIC_ID) return { skipped: true, reason: "HCS_TOPIC_ID not set" };

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore — @hashgraph/sdk is an optional runtime dependency; install with: npm i @hashgraph/sdk
    const { Client, PrivateKey, AccountId, TopicMessageSubmitTransaction } =
      await import("@hashgraph/sdk").catch(() => { throw new Error("@hashgraph/sdk not installed — run: npm i @hashgraph/sdk"); });

    const accountId  = AccountId.fromString(process.env.HEDERA_ACCOUNT_ID!);
    const privateKey = PrivateKey.fromStringECDSA(process.env.HEDERA_PRIVATE_KEY!);
    const hclient    = Client.forTestnet().setOperator(accountId, privateKey);

    const extra   = (() => { try { return JSON.parse(details); } catch { return { raw: details }; } })();
    const payload = JSON.stringify({ ts: new Date().toISOString(), level, event, ...extra });
    // One HCS message: the SDK splits it into numbered chunks (HIP chunking) that the mirror node links by initial tx id.
    const tx      = await new TopicMessageSubmitTransaction({ topicId: HCS_TOPIC_ID, message: payload }).setMaxChunks(20).execute(hclient);
    const receipt = await tx.getReceipt(hclient);
    const lastSeq = Number(receipt.topicSequenceNumber);

    hclient.close();
    return { sequenceNumber: lastSeq, skipped: false };
  },
});
