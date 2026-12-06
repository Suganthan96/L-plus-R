// On-chain addresses and policy constants for L+R on Hedera testnet (chain 296).
// All amounts in smallest unit: USDC = 6 decimals, HBAR = 8 decimals (tinybars).

export const CHAIN_ID  = 296;
export const RPC_URL   = "https://testnet.hashio.io/api";

export const GUARDIAN_GUARD  = "0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9"; // v5: HIP-1215 on-chain timer, V2 swaps, 0x168 pricer, owner sweep (Dec 5 2026)
export const LENDING_VAULT   = "0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87"; // HbarLendingVault: HBAR collateral, USDC debt, 0x168 pricing
export const PRICER          = "0x56F4fd089d1f2b20377897226e783f2fe6018648"; // ExchangeRatePricer used by the guard
export const BONZO_POOL      = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";
export const SAUCER_ROUTER   = "0x0000000000000000000000000000000000004b40"; // SaucerSwap V2 testnet (verified Dec 5 2026)

// HTS token addresses on Hedera testnet (from getReservesList() on Bonzo pool Dec 5 2026)
export const WHBAR           = "0x0000000000000000000000000000000000003aD2"; // 0.0.15058, 8 dec
export const USDC            = "0x0000000000000000000000000000000000001549"; // 0.0.5449, 6 dec

// Bonzo aToken + varDebt for WHBAR (from AaveProtocolDataProvider)
export const WHBAR_ATOKEN    = "0xf594C3d27463bEd0f651847aa7d323908CB5FFaA";
export const WHBAR_VAR_DEBT  = "0xF9f8309a8F55e8E480B214B6725F8419FA029D57";

// Bonzo infrastructure contracts
export const WETH_GATEWAY        = "0x16197Ef10F26De77C9873d075f8774BdEc20A75d";
export const BONZO_DATA_PROVIDER = "0x121A2AFFA5f595175E60E01EAeF0deC43Cc3b024";
export const BONZO_ORACLE        = "0x9B940a1e60D652bCaf09C1d2224d1A4a544FDFb0"; // Supra oracle (testnet: broken)

// HCS topic ID for audit log (create one and set here)
export const HCS_TOPIC_ID    = process.env.HCS_TOPIC_ID ?? "";

// ERC-8004 Agent Identity Registry (deployed on Hedera testnet Dec 5 2026)
export const AGENT_REGISTRY  = "0xc98c0DEd35a8606d0536282643238Fd3a6871B48"; // 0.0.11742822
export const CALLIOPE_AGENT_ID = 1n;  // ERC-8004 agentId (ERC-721 tokenId)
export const SELENE_AGENT_ID   = 2n;  // ERC-8004 agentId (ERC-721 tokenId)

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
