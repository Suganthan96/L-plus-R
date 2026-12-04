// On-chain addresses and policy constants for L+R on Hedera testnet (chain 296).
// All amounts in smallest unit: USDC = 6 decimals, HBAR = 8 decimals (tinybars).

export const CHAIN_ID  = 296;
export const RPC_URL   = "https://testnet.hashio.io/api";

export const GUARDIAN_GUARD  = "0xf2900aE20E931C68d17841860d80FCA249b86a88";
export const BONZO_POOL      = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";
export const SAUCER_ROUTER   = "0x00000000000000000000000000000000000049C0";
export const WHBAR           = "0xb1F616b8134F602c3Bb465fB5b5e6565cCAd37Ed";

// USDC testnet — HTS token 0.0.456858
export const USDC            = "0x0000000000000000000000000000000000006F9a";

// HCS topic ID for audit log (create one and set here)
export const HCS_TOPIC_ID    = process.env.HCS_TOPIC_ID ?? "";

// Policy mirrors GuardianGuard on-chain policy (6-decimal USD units)
export const POLICY = {
  perActionCap:      50_000_000,   // $50
  withoutHumanLimit:  5_000_000,   // $5  — below this no approval sig needed
  largeLimit:        50_000_000,   // $50
  dailyCap:         200_000_000,   // $200
};

// Health factor thresholds
export const HF_DANGER   = 1.10;   // must act now
export const HF_WARNING  = 1.30;   // calliope should propose
export const HF_SAFE     = 1.50;   // no action needed

// Poll interval in ms
export const POLL_INTERVAL_MS = 30_000;
