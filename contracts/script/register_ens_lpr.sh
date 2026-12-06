#!/usr/bin/env bash
# register_ens_lpr.sh — Register lpr.eth on Sepolia + set all ENSIP-25/26/28/31 records
#
# Prerequisites:
#   - .env loaded with CALLIOPE_PK and OWNER_ADDRESS
#   - ~0.5 Sepolia ETH at OWNER_ADDRESS (get from https://sepoliafaucet.com)
#
# Usage:
#   cd /path/to/L-plus-R/contracts
#   source ../agents/.env
#   bash script/register_ens_lpr.sh

set -euo pipefail

SEPOLIA_RPC="https://ethereum-sepolia-rpc.publicnode.com"
CTRL="0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONTRACTS_DIR="$(dirname "$SCRIPT_DIR")"

# ── verify env ────────────────────────────────────────────────────────────────
if [[ -z "${CALLIOPE_PK:-}" || -z "${OWNER_ADDRESS:-}" ]]; then
  echo "ERROR: Set CALLIOPE_PK and OWNER_ADDRESS in environment"
  echo "  source ../agents/.env && bash script/register_ens_lpr.sh"
  exit 1
fi

# ── check availability ────────────────────────────────────────────────────────
echo "Checking lpr.eth availability on Sepolia..."
AVAILABLE=$(cast call $CTRL "available(string)(bool)" "lpr" --rpc-url $SEPOLIA_RPC)
if [[ "$AVAILABLE" != "true" ]]; then
  echo "ERROR: lpr.eth is not available on Sepolia (available=$AVAILABLE)"
  exit 1
fi
echo "lpr.eth is available"

# ── check balance ─────────────────────────────────────────────────────────────
BALANCE=$(cast balance $OWNER_ADDRESS --rpc-url $SEPOLIA_RPC)
echo "Wallet balance: $(cast to-unit $BALANCE ether) Sepolia ETH"
if (( BALANCE < 400000000000000000 )); then
  echo "WARNING: Low balance. Need ~0.4 ETH for registration."
  echo "Get Sepolia ETH from: https://sepoliafaucet.com or https://faucet.sepolia.dev"
fi

# ── Step 1: Commit ────────────────────────────────────────────────────────────
echo ""
echo "Step 1/2: Sending commitment..."
cd "$CONTRACTS_DIR"
forge script script/ENS_Step1_Commit.s.sol \
  --rpc-url $SEPOLIA_RPC \
  --broadcast \
  --private-key $CALLIOPE_PK \
  -q 2>&1 | grep -E "(Commitment|Committed|Error|hash|tx)" || true

echo ""
echo "Waiting 70 seconds for commitment to mature..."
for i in $(seq 70 -1 1); do
  printf "\r  %02d seconds remaining..." $i
  sleep 1
done
echo ""
echo "Commitment matured."

# ── Step 2: Register + subnames + records ─────────────────────────────────────
echo ""
echo "Step 2/2: Registering lpr.eth + setting all ENSIP records..."
forge script script/ENS_Step2_Register.s.sol \
  --rpc-url $SEPOLIA_RPC \
  --broadcast \
  --private-key $CALLIOPE_PK \
  -vv 2>&1 | grep -E "(registered|created|set|Error|hash|ENSIP|calliope|selene)" || true

echo ""
echo "=== Done ==="
echo "Verify on Sepolia ENS:"
echo "  https://app.ens.domains/lpr.eth?tab=records&chain=sepolia"
echo "  https://app.ens.domains/calliope.lpr.eth?tab=records&chain=sepolia"
echo "  https://app.ens.domains/selene.lpr.eth?tab=records&chain=sepolia"
