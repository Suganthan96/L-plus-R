// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";

// HTS precompile — associate tokens from Solidity (HIP-206)
interface IHTS {
    function associateToken(address account, address token) external returns (int64);
}

/**
 * Associate USDC and WHBAR with the GuardianGuard contract so it can hold them.
 *
 * Usage:
 *   forge script script/Associate.s.sol \
 *     --rpc-url hedera_testnet \
 *     --broadcast \
 *     --private-key $DEPLOYER_PK
 *
 * Required env:
 *   DEPLOYER_PK        — same key used to deploy
 *   GUARDIAN_GUARD     — deployed GuardianGuard address
 */
contract Associate is Script {
    IHTS constant HTS = IHTS(0x0000000000000000000000000000000000000167);

    // Hedera testnet token addresses (HTS)
    // USDC testnet: 0.0.456858  → EVM 0x0000000000000000000000000000000000006f9a
    address constant USDC  = 0x0000000000000000000000000000000000006F9a;
    // WHBAR testnet: 0.0.5816542 → EVM 0xb1F616b8134F602c3Bb465fB5b5e6565cCAd37Ed
    address constant WHBAR = 0xb1F616b8134F602c3Bb465fB5b5e6565cCAd37Ed;

    function run() external {
        address guard = vm.envAddress("GUARDIAN_GUARD");
        vm.startBroadcast();

        int64 r1 = HTS.associateToken(guard, USDC);
        console.log("Associate USDC  responseCode:", uint256(int256(r1)));  // 22 = SUCCESS

        int64 r2 = HTS.associateToken(guard, WHBAR);
        console.log("Associate WHBAR responseCode:", uint256(int256(r2)));  // 22 = SUCCESS

        vm.stopBroadcast();
        console.log("Done. Guard can now hold USDC and WHBAR.");
    }
}
