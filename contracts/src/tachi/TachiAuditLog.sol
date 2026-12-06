// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title TachiAuditLog
/// @notice Append-only audit log for the guardians' decisions on the Bitcoin (Tachi) side: the Tachi
///         counterpart of the Hedera Consensus Service topic. Each entry is emitted as an event (log data
///         is far cheaper than storage); readers fetch it back from the transaction receipt.
contract TachiAuditLog {
    address public immutable owner;
    uint256 public count;

    event Logged(uint256 indexed id, string level, string eventName, string entry);

    error NotOwner();

    constructor() { owner = msg.sender; }

    /// @param entry the full JSON audit entry (proposal, verdict, tx references)
    function log(string calldata level, string calldata eventName, string calldata entry) external returns (uint256 id) {
        if (msg.sender != owner) revert NotOwner();
        id = ++count;
        emit Logged(id, level, eventName, entry);
    }
}
