// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IERC20G { function approve(address, uint256) external returns (bool); }
interface ILoanTarget {
    function repay(address, uint256, uint256, address) external returns (uint256);
    function deposit(address, uint256, address, uint16) external;
}
interface IValuer { function btcToUsd(uint256) external view returns (uint256); }

/// @notice The only path for the L+R agents to act on the user's Bitcoin-side loan on Tachi.
///         Enforces target allow-list, per-action / without-human / daily caps, an EIP-712 device
///         approval above the without-human limit, and stores every decision hash as evidence.
contract TachiGuard {
    enum Action { REPAY, ADD_COLLATERAL }
    struct Policy { uint64 perActionCap; uint64 withoutHumanLimit; uint64 dailyCap; uint32 version; } // one storage slot

    error NotOwner();
    error NotCalliope();
    error TargetNotPermitted();
    error ExceedsPerActionCap();
    error DailyCapReached();
    error ApprovalExpired();
    error BadDeviceOrNonce();
    error ApprovalSigRequired();
    error BadApprovalSig();
    error ApproveFailed();
    error UnpricedAsset();

    bytes32 public constant APPROVAL_TYPEHASH = keccak256(
        "Approval(address guard,uint8 action,address asset,uint256 amount,address target,uint256 nonce,uint256 expiry)"
    );
    bytes32 public immutable DOMAIN_SEPARATOR;

    address public immutable owner;
    address public immutable calliope;
    address public immutable usdToken;   // valued 1:1 (6 dec)
    address public immutable btcToken;   // valued via valuer
    address public immutable valuer;     // BtcLoanVault (btcToUsd)
    Policy public policy;
    address public immutable permittedTarget;
    mapping(address => bool) public deviceKeys;
    mapping(address => uint256) public nonces;
    mapping(uint256 => bytes32) public decisionHashes;
    uint256 public decisionCount;
    uint64 public dayStart;
    uint192 public spentToday;

    event ActionExecuted(uint256 indexed id, Action action, address asset, uint256 amount, address target, bytes32 decisionHash);

    constructor(address _calliope, address _usd, address _btc, address _valuer, address _target, Policy memory _p) {
        owner = msg.sender; calliope = _calliope; usdToken = _usd; btcToken = _btc; valuer = _valuer;
        permittedTarget = _target; policy = _p;
        DOMAIN_SEPARATOR = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256("TachiGuard"), keccak256("1"), block.chainid, address(this)
        ));
    }

    modifier onlyOwner() { if (!(msg.sender == owner)) revert NotOwner(); _; }
    function setPolicy(Policy calldata p) external onlyOwner { policy = p; }
    function addDeviceKey(address k) external onlyOwner { deviceKeys[k] = true; }
    function permittedTargets(address t) external view returns (bool) { return t == permittedTarget; }

    function usdValue(address asset, uint256 amount) public view returns (uint256) {
        if (asset == usdToken) return amount;
        if (asset == btcToken) return IValuer(valuer).btcToUsd(amount);
        revert UnpricedAsset();
    }

    function execute(
        Action action, address asset, uint256 amount, address target, bytes32 decisionHash,
        bytes calldata approvalSig, address deviceKey, uint256 nonce, uint256 expiry
    ) external {
        if (!(msg.sender == calliope)) revert NotCalliope();
        if (!(target == permittedTarget)) revert TargetNotPermitted();
        uint64 today = uint64(block.timestamp / 1 days * 1 days);
        if (today > dayStart) { dayStart = today; spentToday = 0; }
        uint256 usd = usdValue(asset, amount);
        if (!(usd <= policy.perActionCap)) revert ExceedsPerActionCap();
        if (!(spentToday + usd <= policy.dailyCap)) revert DailyCapReached();
        if (usd > policy.withoutHumanLimit) {
            if (!(block.timestamp <= expiry)) revert ApprovalExpired();
            if (!(deviceKeys[deviceKey] && nonces[deviceKey] == nonce)) revert BadDeviceOrNonce();
            bytes32 digest = keccak256(abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, keccak256(abi.encode(
                APPROVAL_TYPEHASH, address(this), uint8(action), asset, amount, target, nonce, expiry))));
            if (!(approvalSig.length == 65)) revert ApprovalSigRequired();
            (bytes32 r, bytes32 s) = abi.decode(approvalSig[:64], (bytes32, bytes32));
            if (!(ecrecover(digest, uint8(approvalSig[64]), r, s) == deviceKey)) revert BadApprovalSig();
            nonces[deviceKey]++;
        }
        uint256 id = ++decisionCount;
        decisionHashes[id] = decisionHash;
        spentToday += uint192(usd);
        if (!(IERC20G(asset).approve(target, amount))) revert ApproveFailed();
        if (action == Action.REPAY) ILoanTarget(target).repay(asset, amount, 2, owner);
        else ILoanTarget(target).deposit(asset, amount, owner, 0);
        emit ActionExecuted(id, action, asset, amount, target, decisionHash);
    }
}
