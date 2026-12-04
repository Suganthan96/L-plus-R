// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {GuardianGuard}   from "../src/GuardianGuard.sol";

/**
 * Usage (Hedera testnet):
 *   forge script script/Deploy.s.sol \
 *     --rpc-url hedera_testnet \
 *     --broadcast \
 *     --private-key $DEPLOYER_PK
 *
 * Required env vars (set in .env, never commit):
 *   DEPLOYER_PK      — ECDSA private key (ED25519 does not work over JSON-RPC relay)
 *   CALLIOPE_ADDR    — EVM address of the Calliope agent wallet
 *   DEVICE_KEY_ADDR  — EVM address of the user's device key
 *
 * Permitted targets on Hedera testnet:
 *   Bonzo Lend pool:   0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2
 *   SaucerSwap router: resolve 0.0.19264 → EVM address via mirror node first
 */
contract Deploy is Script {
    // Bonzo Lend pool — Hedera testnet
    address constant BONZO_POOL    = 0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2;
    // SaucerSwap RouterV3 EVM address (0.0.19264 resolved)
    address constant SAUCER_ROUTER = 0x00000000000000000000000000000000000049C0;

    function run() external {
        address calliopeAddr = vm.envAddress("CALLIOPE_ADDR");
        address deviceKeyAddr = vm.envAddress("DEVICE_KEY_ADDR");

        address[] memory targets = new address[](2);
        targets[0] = BONZO_POOL;
        targets[1] = SAUCER_ROUTER;

        address[] memory keys = new address[](1);
        keys[0] = deviceKeyAddr;

        GuardianGuard.Policy memory pol = GuardianGuard.Policy({
            perActionCap:      50_000_000,   // $50 per action  (6-dec USD equivalent)
            withoutHumanLimit:  5_000_000,   // $5  auto-timer threshold
            largeLimit:        50_000_000,   // $50 triggers second wallet sig (same as cap for demo)
            dailyCap:         200_000_000,   // $200 per day
            policyVersion:     1
        });

        vm.startBroadcast();
        GuardianGuard guard = new GuardianGuard(calliopeAddr, targets, keys, pol);
        vm.stopBroadcast();

        console.log("GuardianGuard deployed to:", address(guard));
        console.log("Owner (you):", guard.owner());
        console.log("Calliope:   ", guard.calliope());
    }
}
