// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// Hedera Schedule Service system contract — HIP-1215.
// Address: 0x000000000000000000000000000000000000016B
// scheduleCall() released in consensus node v0.68.
//
// Key behaviour from docs:
//   - expirySecond is an ABSOLUTE unix timestamp (not a delay)
//   - On success: returns responseCode=22 and the scheduleAddress
//   - Does NOT revert on failure — check responseCode
//   - deleteSchedule() cancels; only the creator can delete
interface IScheduleService {
    // Schedule a contract call.
    // to:           target contract
    // expirySecond: absolute unix timestamp at which the call executes/expires
    // gasLimit:     max gas for the scheduled call
    // value:        HBAR to send with the call, in tinybars
    // callData:     ABI-encoded call data
    // Returns (responseCode, scheduleAddress); responseCode 22 = SUCCESS.
    function scheduleCall(
        address to,
        uint256 expirySecond,
        uint256 gasLimit,
        uint64  value,
        bytes   calldata callData
    ) external returns (int64 responseCode, address scheduleAddress);

    // Cancel a scheduled call by its schedule address.
    // Returns responseCode; 22 = SUCCESS.
    function deleteSchedule(address scheduleAddress) external returns (int64);

    // Check if the network has capacity to schedule at a given second.
    function hasScheduleCapacity(uint256 expirySecond, uint256 gasLimit) external view returns (bool);
}
