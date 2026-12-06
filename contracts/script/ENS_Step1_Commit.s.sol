// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";

// Sepolia ENS contracts (ENSv1 legacy, still live)
address constant CTRL = 0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968; // ETHRegistrarController
address constant RESOLVER = 0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5; // PublicResolver

interface IETHRegistrarController {
    function makeCommitment(
        string memory   name,
        address         owner,
        uint256         duration,
        bytes32         secret,
        address         resolver,
        bytes[] memory  data,
        bool            reverseRecord,
        uint16          ownerControlledFuses
    ) external pure returns (bytes32);

    function commit(bytes32 commitment) external;
}

/**
 * ENS Step 1 — Commit for lpr.eth on Sepolia
 *
 * Usage:
 *   forge script contracts/script/ENS_Step1_Commit.s.sol \
 *     --rpc-url https://ethereum-sepolia-rpc.publicnode.com \
 *     --broadcast \
 *     --private-key $CALLIOPE_PK
 *
 * Wait at least 65 seconds, then run Step 2.
 */
contract ENS_Step1_Commit is Script {
    // Fixed secret — keep the same value in Step 2
    bytes32 constant SECRET = 0x4c2b522d6c70722e6574682d6861636b6174686f6e2d323032362d454e532121;

    function run() external {
        address owner = vm.envAddress("OWNER_ADDRESS");
        uint256 pk    = vm.envUint("CALLIOPE_PK");

        bytes32 commitment = IETHRegistrarController(CTRL).makeCommitment(
            "lpr",          // name (without .eth)
            owner,
            28 days,       // 28 days (hackathon)
            SECRET,
            RESOLVER,
            new bytes[](0), // no inline record data; set records in Step 2
            false,          // no reverse record
            0               // no owner-controlled fuses
        );

        console.log("Commitment: %s", vm.toString(commitment));
        console.log("Owner:      %s", owner);

        vm.startBroadcast(pk);
        IETHRegistrarController(CTRL).commit(commitment);
        vm.stopBroadcast();

        console.log("");
        console.log("Committed. Wait >= 65 seconds, then run ENS_Step2_Register.s.sol");
    }
}
