import { createStep, createWorkflow } from "@mastra/core/workflows";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { keccak256, toHex } from "viem";
import { fetchHealthFactor } from "../tools/bonzo.js";
import { fetchPrices } from "../tools/prices.js";
import { executeGuardianAction } from "../tools/guardian.js";
import { logToHCS } from "../tools/hcs.js";

// ─── Shared schemas ───────────────────────────────────────────────────────────

const PositionSchema = z.object({
  healthFactor:        z.number(),
  totalCollateralUSD:  z.number(),
  totalDebtUSD:        z.number(),
  availableBorrowsUSD: z.number(),
  ltv:                 z.number(),
});

const PriceSchema = z.object({
  hbarUsd: z.number(),
  usdcUsd: z.number(),
  source:  z.string(),
  sources: z.array(z.object({ name: z.string(), hbarUsd: z.number() })),
});

const ProposalSchema = z.object({
  action:     z.enum(["none", "REPAY", "ADD_COLLATERAL", "SWAP"]),
  asset:      z.string(),
  amount:     z.string(),
  target:     z.string(),
  extraData:  z.string(),
  reasoning:  z.string(),
  urgency:    z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  confidence: z.number(),
});

const VerdictSchema = z.object({
  verdict:    z.enum(["APPROVE", "VETO"]),
  reasoning:  z.string(),
  conditions: z.string(),
});

const ExecutionResultSchema = z.object({
  executed:   z.boolean(),
  txHash:     z.string().optional(),
  skipReason: z.string().optional(),
});

// ─── Step 1: fetch position and prices ───────────────────────────────────────

const fetchPositionStep = createStep(createTool({
  id: "fetchPosition",
  description: "Fetch health factor and HBAR price in parallel",
  inputSchema: z.object({ walletAddress: z.string() }),
  outputSchema: z.object({ position: PositionSchema, prices: PriceSchema, walletAddress: z.string() }),
  execute: async (ctx) => {
    const { walletAddress } = ctx.context;
    const [position, prices] = await Promise.all([
      fetchHealthFactor.execute!({ context: { walletAddress }, runtimeContext: ctx.runtimeContext }),
      fetchPrices.execute!({ context: {}, runtimeContext: ctx.runtimeContext }),
    ]);
    return { position, prices, walletAddress };
  },
}));

// ─── Step 2: Calliope proposes ────────────────────────────────────────────────

const calliopeStep = createStep(createTool({
  id: "calliopePropose",
  description: "Calliope analyses position and proposes an action",
  inputSchema: z.object({ position: PositionSchema, prices: PriceSchema, walletAddress: z.string() }),
  outputSchema: z.object({ proposal: ProposalSchema, position: PositionSchema, prices: PriceSchema }),
  execute: async (ctx) => {
    const { position, prices, walletAddress } = ctx.context;
    const mastra = ctx.mastra;
    if (!mastra) throw new Error("mastra not available in step context");

    const agent = mastra.getAgent("calliope");
    const prompt = `
Current DeFi position on Hedera testnet for wallet ${walletAddress}:
Health factor:    ${position.healthFactor.toFixed(4)}
Total collateral: $${position.totalCollateralUSD.toFixed(2)}
Total debt:       $${position.totalDebtUSD.toFixed(2)}
HBAR/USD: $${prices.hbarUsd.toFixed(4)} (${prices.source})

Analyse and propose one protective action if needed.
`.trim();

    const response = await agent.generate(prompt, { maxSteps: 3 });
    const raw = response.text.trim();
    const jsonStr = raw.match(/```json\n([\s\S]+?)\n```/)?.[1] ?? raw;
    let parsed: unknown;
    try { parsed = JSON.parse(jsonStr); }
    catch { throw new Error(`Calliope bad JSON:\n${raw}`); }

    return { proposal: ProposalSchema.parse(parsed), position, prices };
  },
}));

// ─── Step 3: Selene reviews ───────────────────────────────────────────────────

const seleneStep = createStep(createTool({
  id: "seleneReview",
  description: "Selene reviews Calliope's proposal and approves or vetoes",
  inputSchema: z.object({ proposal: ProposalSchema, position: PositionSchema, prices: PriceSchema }),
  outputSchema: z.object({ proposal: ProposalSchema, verdict: VerdictSchema }),
  execute: async (ctx) => {
    const { proposal, position, prices } = ctx.context;

    if (proposal.action === "none") {
      return {
        proposal,
        verdict: { verdict: "APPROVE" as const, reasoning: "No action proposed — nothing to review.", conditions: "" },
      };
    }

    const mastra = ctx.mastra;
    if (!mastra) throw new Error("mastra not available in step context");

    const agent  = mastra.getAgent("selene");
    const prompt = `
Calliope proposed this action — review it:
Health factor: ${position.healthFactor.toFixed(4)}
Collateral:    $${position.totalCollateralUSD.toFixed(2)}
Debt:          $${position.totalDebtUSD.toFixed(2)}
Proposal:      ${JSON.stringify(proposal, null, 2)}
HBAR/USD: $${prices.hbarUsd.toFixed(4)}
`.trim();

    const response = await agent.generate(prompt, { maxSteps: 2 });
    const raw2 = response.text.trim();
    const jsonStr2 = raw2.match(/```json\n([\s\S]+?)\n```/)?.[1] ?? raw2;
    let parsed2: unknown;
    try { parsed2 = JSON.parse(jsonStr2); }
    catch { throw new Error(`Selene bad JSON:\n${raw2}`); }

    return { proposal, verdict: VerdictSchema.parse(parsed2) };
  },
}));

// ─── Step 4: Execute if approved ─────────────────────────────────────────────

const executeStep = createStep(createTool({
  id: "executeAction",
  description: "Execute the approved action on-chain via GuardianGuard",
  inputSchema: z.object({ proposal: ProposalSchema, verdict: VerdictSchema }),
  outputSchema: ExecutionResultSchema,
  execute: async (ctx) => {
    const { proposal, verdict } = ctx.context;

    if (verdict.verdict === "VETO" || proposal.action === "none") {
      await logToHCS.execute!({
        context: {
          level:   verdict.verdict === "VETO" ? "VETO" : "INFO",
          event:   "CYCLE_NO_ACTION",
          details: JSON.stringify({ reason: verdict.reasoning, verdict: verdict.verdict, action: proposal.action }),
        },
        runtimeContext: ctx.runtimeContext,
      });
      return {
        executed:   false,
        skipReason: verdict.verdict === "VETO" ? `Vetoed: ${verdict.reasoning}` : "No action needed",
      };
    }

    const decisionHash = keccak256(toHex(JSON.stringify({ proposal, verdict, ts: Date.now() })));

    const result = await executeGuardianAction.execute!({
      context: {
        action:       proposal.action as "REPAY" | "ADD_COLLATERAL" | "SWAP",
        asset:        proposal.asset,
        amount:       proposal.amount,
        target:       proposal.target,
        extraData:    proposal.extraData || "0x",
        decisionHash,
      },
      runtimeContext: ctx.runtimeContext,
    });

    await logToHCS.execute!({
      context: {
        level:   result.success ? "ACTION" : "ERROR",
        event:   result.success ? "GUARDIAN_EXECUTE_SUCCESS" : "GUARDIAN_EXECUTE_FAILED",
        details: JSON.stringify({ txHash: result.txHash, gasUsed: result.gasUsed, error: result.errorMsg, proposal, verdict }),
      },
      runtimeContext: ctx.runtimeContext,
    });

    return { executed: result.success, txHash: result.txHash };
  },
}));

// ─── Compose ──────────────────────────────────────────────────────────────────

export const guardianCycle = createWorkflow({
  id: "guardianCycle",
  description: "One L+R cycle: fetch → Calliope proposes → Selene reviews → execute → HCS log",
  inputSchema:  z.object({ walletAddress: z.string() }),
  outputSchema: ExecutionResultSchema,
  steps: [fetchPositionStep, calliopeStep, seleneStep, executeStep],
})
  .then(fetchPositionStep)
  .then(calliopeStep)
  .then(seleneStep)
  .then(executeStep)
  .commit();
