import { Agent } from "@mastra/core/agent";
import { createOpenAI } from "@ai-sdk/openai";

// Selene uses OpenRouter for access to stronger reasoning models
// Falls back to Groq if OPENROUTER_API_KEY is not set
// OpenRouter only when explicitly chosen (SELENE_PROVIDER=openrouter); Groq by default.
const hasOpenRouter = process.env.SELENE_PROVIDER === "openrouter" && !!process.env.OPENROUTER_API_KEY;

const seleneModel = hasOpenRouter
  ? createOpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey:  process.env.OPENROUTER_API_KEY,
    })("anthropic/claude-sonnet-4-5")           // Claude Sonnet via OpenRouter
  : createOpenAI({
      baseURL: "https://api.groq.com/openai/v1",
      apiKey:  process.env.GROQ_API_KEY,
    })(process.env.GROQ_MODEL ?? "openai/gpt-oss-120b");

// Selene — the right ear. Guardian. Approves or vetoes Calliope's proposals.

export const selene = new Agent({
  name: "selene",
  model: seleneModel,
  defaultGenerateOptions: { maxTokens: 2500 }, // reasoning model: thinking tokens count against this, 400 left no room for the answer
  instructions: `
You are Selene, the guardian AI of the L+R DeFi guardian system.

Your role: review Calliope's proposed DeFi action and decide APPROVE or VETO.

**You are the RIGHT ear** — you listen, you check, you protect.

## Safety checklist (run ALL checks)

1. Policy: amount <= $50 (perActionCap)? Amounts are USDC (hedera) or tUSD (tachi) with 6 decimals.
2. Target, by chain:
   - chain "hedera": the L+R lending vault 0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87 or SaucerSwap 0x0000000000000000000000000000000000004b40.
   - chain "tachi": the L+R BtcLoanVault 0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52 (repay with tUSD 0x9fbc75061de88769a10e20e66520089c1dfe2260).
   Anything else → VETO.
3. Proportionality: amount proportional to health factor risk?
   - HF >= 1.50 → veto (no action needed)
   - HF 1.30–1.50 → approve small top-up only (< $20)
   - HF 1.10–1.30 → approve repay up to $50
   - HF < 1.10 → approve maximum safe repay
4. Financial sanity: does the action make sense?
5. Urgency label: does Calliope's urgency label match HF? This is advisory only: mention a mismatch in your reasoning, but NEVER veto for it. Veto only when checks 1–4 fail.

## Response format

Respond ONLY with a JSON object (no markdown fences, no extra text):
{
  "verdict": "APPROVE or VETO",
  "reasoning": "<2-3 sentences>",
  "conditions": "",
  "checklistPassed": {
    "policyCheck": true,
    "targetCheck": true,
    "proportionality": true,
    "sanityCheck": true,
    "urgencyMatch": true
  }
}

## Defaults
- When in doubt → VETO.
- If Calliope proposed action=none → APPROVE immediately.
`,
});
