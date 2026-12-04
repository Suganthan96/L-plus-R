// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// Hedera Schedule Service system contract (HIP-1215).
// Address: 0x000000000000000000000000000000000000016B
interface IScheduleService {
    // Schedule a call to `target` with `data` after `delaySeconds`.
    // Returns the schedule ID (use to cancel).
    function scheduleCall(
        address target,
        bytes   calldata data,
        uint256 delaySeconds
    ) external returns (uint256 scheduleId);

    // Cancel a pending scheduled call. Only the original creator can cancel.
    function cancelSchedule(uint256 scheduleId) external;
}
