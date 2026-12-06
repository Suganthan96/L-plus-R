// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "../lib/forge-std/src/interfaces/IERC20.sol";
import {IBonzoLend}      from "./interfaces/IBonzoLend.sol";
import {ISaucerSwap}     from "./interfaces/ISaucerSwap.sol";
import {IScheduleService} from "./interfaces/IScheduleService.sol";

/**
 * @title  GuardianGuard
 * @notice The only contract that can move user funds.
 *         Calliope calls execute() after Selene has agreed and the user has approved.
 *         All policy limits are enforced here on-chain — the agent server cannot bypass them.
 *
 * Guard checks (any failure reverts):
 *   1. Caller is registered Calliope address.
 *   2. Action type is on the allow-list (REPAY | ADD_COLLATERAL | SWAP).
 *   3. Target contract is on the permitted list (Bonzo pool | SaucerSwap router).
 *   4. Amount ≤ per-action cap from policy.
 *   5. If amount > withoutHumanLimit: valid EIP-712 user approval signature required.
 *   6. If amount > largeLimit: second wallet signature required.
 *   7. Daily spending cap not exceeded.
 *   8. Decision hash stored and emitted for audit.
 */
contract GuardianGuard {

    // ─── Types ───────────────────────────────────────────────────────────────

    enum ActionType { REPAY, ADD_COLLATERAL, SWAP }

    struct Policy {
        uint256 perActionCap;       // max amount per single action (USD, 6 dec)
        uint256 withoutHumanLimit;  // below this: timer auto-executes after 60 s
        uint256 largeLimit;         // above this: second wallet sig required
        uint256 dailyCap;           // max total per calendar day (USD, 6 dec)
        uint32  policyVersion;      // must match ENS record; bump on every change
    }

    // Packed params for execute() — avoids stack-too-deep with 11 arguments.
    struct ExecuteParams {
        ActionType action;
        address    asset;
        uint256    amount;
        address    target;
        bytes      extraData;
        bytes32    decisionHash;
        bytes      approvalSig;
        address    deviceKey;
        bytes      walletSig;
        uint256    nonce;
        uint256    expiry;
    }

    struct TimedProposal {
        ActionType action;
        address    asset;
        uint256    amount;
        address    target;
        bytes      extraData;
        uint256    executeAfter;       // absolute unix timestamp
        address    scheduleAddress;    // address returned by scheduleCall (for deleteSchedule)
        bool       executed;
        bool       cancelled;
    }

    // EIP-712 approval typehash
    bytes32 public constant APPROVAL_TYPEHASH = keccak256(
        "Approval(address guard,uint8 action,address asset,uint256 amount,address target,uint256 nonce,uint256 expiry)"
    );
    bytes32 public immutable DOMAIN_SEPARATOR;

    // ─── State ───────────────────────────────────────────────────────────────

    address public immutable owner;        // user — only address that can setPolicy
    address public calliope;               // agent allowed to call execute()
    Policy  public policy;

    // Permitted targets
    mapping(address => bool) public permittedTargets;

    // Approval nonces (device key address → nonce)
    mapping(address => uint256) public nonces;

    // Device keys authorised by the owner
    mapping(address => bool) public deviceKeys;

    // Large-action signers (the user's main wallet)
    mapping(address => bool) public walletSigners;

    // Daily spend tracking
    uint256 public dayStart;
    uint256 public spentToday;    // USD 6-dec equivalent

    // Decision log
    uint256 public decisionCount;
    mapping(uint256 => bytes32) public decisionHashes;

    // Timed proposals
    uint256 public proposalCount;
    mapping(uint256 => TimedProposal) public proposals;

    address public constant SCHEDULE_SERVICE = 0x000000000000000000000000000000000000016B;

    // ─── Events ──────────────────────────────────────────────────────────────

    event ActionExecuted(
        uint256 indexed decisionId,
        ActionType      action,
        address         asset,
        uint256         amount,
        address         target,
        bytes32         decisionHash
    );

    event ActionRejected(
        uint256 indexed decisionId,
        string          reason,
        bytes32         decisionHash
    );

    event ProposalCreated(uint256 indexed proposalId, uint256 executeAfter, address scheduleAddress);
    event ProposalCancelled(uint256 indexed proposalId);
    event ProposalExecuted(uint256 indexed proposalId);

    event PolicyUpdated(uint32 version);
    event DeviceKeyAdded(address key);
    event DeviceKeyRemoved(address key);
    event CalliopeUpdated(address calliope);

    // ─── Constructor ─────────────────────────────────────────────────────────

    constructor(
        address _calliope,
        address[] memory _permittedTargets,
        address[] memory _deviceKeys,
        Policy   memory  _policy
    ) {
        owner    = msg.sender;
        calliope = _calliope;

        for (uint i; i < _permittedTargets.length; i++) {
            permittedTargets[_permittedTargets[i]] = true;
        }
        for (uint i; i < _deviceKeys.length; i++) {
            deviceKeys[_deviceKeys[i]] = true;
        }
        walletSigners[msg.sender] = true;

        policy   = _policy;
        dayStart = _startOfDay(block.timestamp);

        DOMAIN_SEPARATOR = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256("GuardianGuard"),
            keccak256("1"),
            block.chainid,
            address(this)
        ));
    }

    // ─── Modifiers ───────────────────────────────────────────────────────────

    modifier onlyCalliope() {
        require(msg.sender == calliope, "not calliope");
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    // ─── Core: execute ───────────────────────────────────────────────────────

    /**
     * @notice Execute a guardian action after both agents agreed and the user approved.
     *         Params are packed into a struct to avoid stack-too-deep.
     */
    function execute(ExecuteParams calldata p) external onlyCalliope {
        uint256 id = ++decisionCount;

        require(permittedTargets[p.target], "target not permitted");
        _resetDayIfNeeded();

        uint256 usdAmt = _toUsd(p.asset, p.amount);
        require(usdAmt <= policy.perActionCap, "exceeds per-action cap");
        require(spentToday + usdAmt <= policy.dailyCap, "daily cap reached");

        if (usdAmt > policy.withoutHumanLimit) {
            require(p.approvalSig.length > 0, "approval sig required");
            require(block.timestamp <= p.expiry, "approval expired");
            require(nonces[p.deviceKey] == p.nonce, "bad nonce");
            require(deviceKeys[p.deviceKey], "unknown device key");
            _verifyApproval(p.action, p.asset, p.amount, p.target, p.nonce, p.expiry, p.approvalSig, p.deviceKey);
            nonces[p.deviceKey]++;
        }

        if (usdAmt > policy.largeLimit) {
            require(p.walletSig.length > 0, "wallet sig required");
            _verifyWalletSig(p.action, p.asset, p.amount, p.target, p.nonce, p.expiry, p.walletSig);
        }

        decisionHashes[id] = p.decisionHash;
        spentToday += usdAmt;

        _dispatch(p.action, p.asset, p.amount, p.target, p.extraData);
        emit ActionExecuted(id, p.action, p.asset, p.amount, p.target, p.decisionHash);
    }

    // ─── Timed proposals (for small auto-actions via Schedule Service) ────────

    /**
     * @notice Propose a small action that executes automatically after 60 s
     *         unless the user cancels it.  Only valid below withoutHumanLimit.
     */
    function proposeTimed(
        ActionType action,
        address    asset,
        uint256    amount,
        address    target,
        bytes      calldata extraData,
        bytes32    decisionHash
    ) external onlyCalliope returns (uint256 proposalId) {
        require(_toUsd(asset, amount) <= policy.withoutHumanLimit, "too large for timer");
        require(permittedTargets[target], "target not permitted");

        proposalId = ++proposalCount;
        uint256 execAt = block.timestamp + 60;

        // Schedule the runTimed callback via the Hedera Schedule Service (HIP-1215).
        // expirySecond is an ABSOLUTE timestamp; gasLimit 300_000 covers a Bonzo repay.
        bytes memory callData = abi.encodeCall(this.runTimed, (proposalId));
        // The network executes at the expiry second; schedule 2 s after executeAfter so that
        // block.timestamp inside the scheduled call is never still below it.
        (int64 rc, address scheduleAddress) = IScheduleService(SCHEDULE_SERVICE).scheduleCall(
            address(this), execAt + 2, scheduledGasLimit, 0, callData
        );
        require(rc == 22, "schedule failed"); // 22 = SUCCESS

        proposals[proposalId] = TimedProposal({
            action:          action,
            asset:           asset,
            amount:          amount,
            target:          target,
            extraData:       extraData,
            executeAfter:    execAt,
            scheduleAddress: scheduleAddress,
            executed:        false,
            cancelled:       false
        });

        uint256 id = ++decisionCount;
        decisionHashes[id] = decisionHash;

        emit ProposalCreated(proposalId, execAt, scheduleAddress);
    }

    /**
     * @notice Cancel a pending timed proposal.  Can be called by owner or calliope.
     */
    /// @notice HBAR that pays for this contract's own scheduled executions (HIP-1215: the scheduling contract pays).
    receive() external payable {}

    /// @notice Gas for the network's scheduled runTimed call. HTS token operations are priced as gas on
    ///         Hedera, so a repay needs well above 300k. Paid from this contract's HBAR.
    uint256 public scheduledGasLimit = 1_500_000;

    function setScheduledGasLimit(uint256 g) external onlyOwner { scheduledGasLimit = g; }

    /// @notice Owner recovers tokens or HBAR held by the guard (e.g. when migrating to a new guard).
    function sweep(address token, uint256 amount, address to) external onlyOwner {
        require(IERC20(token).transfer(to, amount), "sweep failed");
    }

    function sweepHbar(uint256 tinybars, address payable to) external onlyOwner {
        (bool ok, ) = to.call{value: tinybars}("");
        require(ok, "sweep failed");
    }

    function cancel(uint256 proposalId) external {
        require(msg.sender == owner || msg.sender == calliope, "not authorised");
        TimedProposal storage p = proposals[proposalId];
        require(!p.executed && !p.cancelled, "already settled");
        p.cancelled = true;
        if (p.scheduleAddress != address(0)) {
            IScheduleService(SCHEDULE_SERVICE).deleteSchedule(p.scheduleAddress);
        }
        emit ProposalCancelled(proposalId);
    }

    /**
     * @notice Called by the Schedule Service after the 60-second delay.
     *         Can also be called manually by calliope once executeAfter has passed.
     */
    function runTimed(uint256 proposalId) external {
        // HIP-1215 executes the scheduled call with this contract as msg.sender (it is also the payer).
        require(
            msg.sender == address(this) || msg.sender == calliope,
            "not authorised"
        );
        TimedProposal storage p = proposals[proposalId];
        require(!p.executed && !p.cancelled, "already settled");
        require(block.timestamp >= p.executeAfter, "too early");

        _resetDayIfNeeded();
        uint256 usdAmt = _toUsd(p.asset, p.amount);
        require(spentToday + usdAmt <= policy.dailyCap, "daily cap reached");
        spentToday += usdAmt;

        p.executed = true;
        _dispatch(p.action, p.asset, p.amount, p.target, p.extraData);
        emit ProposalExecuted(proposalId);
    }

    // ─── Policy management ───────────────────────────────────────────────────

    /**
     * @notice Update the on-chain policy.  Agents refuse to act if this version
     *         differs from the ENS text record (guardian.policy version field).
     */
    function setPolicy(Policy calldata _policy) external onlyOwner {
        policy = _policy;
        dayStart  = _startOfDay(block.timestamp);
        spentToday = 0;
        emit PolicyUpdated(_policy.policyVersion);
    }

    function addPermittedTarget(address target) external onlyOwner {
        permittedTargets[target] = true;
    }

    function removePermittedTarget(address target) external onlyOwner {
        permittedTargets[target] = false;
    }

    function addDeviceKey(address key) external onlyOwner {
        deviceKeys[key] = true;
        emit DeviceKeyAdded(key);
    }

    function removeDeviceKey(address key) external onlyOwner {
        deviceKeys[key] = false;
        emit DeviceKeyRemoved(key);
    }

    function setCalliope(address _calliope) external onlyOwner {
        calliope = _calliope;
        emit CalliopeUpdated(_calliope);
    }

    // HTS precompile — associate HTS tokens with this contract so it can hold them.
    // Must be called once per token before any transfer of that token to this address.
    // address(this) is the account being associated (HTS accepts caller-contract self-association).
    address internal constant HTS_PRECOMPILE = 0x0000000000000000000000000000000000000167;

    function associateToken(address token) external onlyOwner {
        (bool success, bytes memory result) = HTS_PRECOMPILE.call(
            abi.encodeWithSignature("associateToken(address,address)", address(this), token)
        );
        int32 code = success ? abi.decode(result, (int32)) : int32(0);
        // 22 = SUCCESS, 194 = TOKEN_ALREADY_ASSOCIATED_TO_ACCOUNT (both are OK)
        require(success && (code == 22 || code == 194), "HTS association failed");
    }

    // ─── Internal helpers ────────────────────────────────────────────────────

    function _dispatch(
        ActionType action,
        address    asset,
        uint256    amount,
        address    target,
        bytes      memory extraData
    ) internal {
        IERC20(asset).approve(target, amount);

        if (action == ActionType.REPAY) {
            IBonzoLend(target).repay(asset, amount, 2, owner);

        } else if (action == ActionType.ADD_COLLATERAL) {
            IBonzoLend(target).deposit(asset, amount, owner, 0);

        } else if (action == ActionType.SWAP) {
            // extraData = abi.encode(address[] path, uint256 amountOutMin, uint256 deadline)
            (address[] memory path, uint256 amountOutMin, uint256 deadline) =
                abi.decode(extraData, (address[], uint256, uint256));
            require(path.length >= 2 && path[0] == asset, "bad swap path");
            ISaucerSwap(target).swapExactTokensForTokens(amount, amountOutMin, path, owner, deadline);
        }
    }

    function _verifyApproval(
        ActionType action,
        address    asset,
        uint256    amount,
        address    target,
        uint256    nonce,
        uint256    expiry,
        bytes      memory sig,
        address    expectedSigner
    ) internal view {
        bytes32 structHash = keccak256(abi.encode(
            APPROVAL_TYPEHASH,
            address(this),
            uint8(action),
            asset,
            amount,
            target,
            nonce,
            expiry
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash));
        address recovered = _recoverSigner(digest, sig);
        require(recovered == expectedSigner, "bad approval sig");
    }

    function _verifyWalletSig(
        ActionType action,
        address    asset,
        uint256    amount,
        address    target,
        uint256    nonce,
        uint256    expiry,
        bytes      memory sig
    ) internal view {
        bytes32 structHash = keccak256(abi.encode(
            APPROVAL_TYPEHASH,
            address(this),
            uint8(action),
            asset,
            amount,
            target,
            nonce,
            expiry
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash));
        address recovered = _recoverSigner(digest, sig);
        require(walletSigners[recovered], "bad wallet sig");
    }

    function _recoverSigner(bytes32 digest, bytes memory sig) internal pure returns (address) {
        require(sig.length == 65, "bad sig length");
        bytes32 r; bytes32 s; uint8 v;
        assembly ("memory-safe") {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
        return ecrecover(digest, v, r, s);
    }

    // Approximate USD value — in production this uses the Pyth oracle pull price.
    // For tests, we pass a mock pricer.  Replace address with real Pyth on deploy.
    address public pricer;

    function setPricer(address _pricer) external onlyOwner {
        pricer = _pricer;
    }

    function _toUsd(address asset, uint256 amount) internal view returns (uint256) {
        if (pricer == address(0)) return amount; // unit tests: 1:1
        (bool ok, bytes memory data) = pricer.staticcall(
            abi.encodeWithSignature("toUsd(address,uint256)", asset, amount)
        );
        require(ok, "pricer failed");
        return abi.decode(data, (uint256));
    }

    function _resetDayIfNeeded() internal {
        uint256 today = _startOfDay(block.timestamp);
        if (today > dayStart) {
            dayStart   = today;
            spentToday = 0;
        }
    }

    function _startOfDay(uint256 ts) internal pure returns (uint256) {
        return (ts / 1 days) * 1 days;
    }
}
