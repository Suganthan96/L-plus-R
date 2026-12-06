// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {GuardianGuard} from "../src/GuardianGuard.sol";

// ─── Mock helpers ────────────────────────────────────────────────────────────

contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint8 public decimals = 6;

    function mint(address to, uint256 amt) external { balanceOf[to] += amt; }
    function approve(address sp, uint256 amt) external returns (bool) {
        allowance[msg.sender][sp] = amt; return true;
    }
    function transfer(address to, uint256 amt) external returns (bool) {
        balanceOf[msg.sender] -= amt; balanceOf[to] += amt; return true;
    }
    function transferFrom(address fr, address to, uint256 amt) external returns (bool) {
        allowance[fr][msg.sender] -= amt; balanceOf[fr] -= amt; balanceOf[to] += amt; return true;
    }
}

contract MockBonzo {
    uint256 public lastRepayAmount;
    uint256 public lastDepositAmount;
    function repay(address, uint256 amount, uint256, address) external returns (uint256) {
        lastRepayAmount = amount; return amount;
    }
    function deposit(address, uint256 amount, address, uint16) external {
        lastDepositAmount = amount;
    }
    function getUserAccountData(address) external pure returns (
        uint256,uint256,uint256,uint256,uint256,uint256
    ) { return (1e18, 5e17, 5e17, 8000, 7500, 2e18); }
}

contract MockSaucerSwap {
    uint256 public lastAmountIn;
    address public lastTo;
    function swapExactTokensForTokens(uint256 amountIn, uint256, address[] calldata path, address to, uint256)
        external returns (uint256[] memory amounts)
    {
        lastAmountIn = amountIn; lastTo = to;
        amounts = new uint256[](path.length);
        amounts[0] = amountIn;
    }
}

contract MockScheduleService {
    uint256 public nextId = 1;
    mapping(address => bool) public cancelled;
    // Matches IScheduleService.scheduleCall real ABI (HIP-1215)
    function scheduleCall(address, uint256, uint256, uint64, bytes calldata)
        external returns (int64, address)
    {
        // Return a fake schedule address derived from nextId
        return (22, address(uint160(nextId++)));
    }
    function deleteSchedule(address sched) external returns (int64) {
        cancelled[sched] = true;
        return 22;
    }
    function hasScheduleCapacity(uint256, uint256) external pure returns (bool) { return true; }
}

// ─── Main test contract ───────────────────────────────────────────────────────

contract GuardianGuardTest is Test {

    GuardianGuard   guard;
    MockERC20       usdc;
    MockBonzo       bonzo;
    MockSaucerSwap  saucer;

    address owner        = makeAddr("owner");
    address calliopeAddr = makeAddr("calliope");
    uint256 devicePk     = 0xdeadbeef1234;
    address deviceKey;

    GuardianGuard.Policy policy;

    address constant SCHEDULE_SVC = 0x000000000000000000000000000000000000016B;

    function setUp() public {
        deviceKey = vm.addr(devicePk);
        usdc      = new MockERC20();
        bonzo     = new MockBonzo();
        saucer    = new MockSaucerSwap();

        policy = GuardianGuard.Policy({
            perActionCap:      50e6,
            withoutHumanLimit: 10e6,
            largeLimit:        100e6,
            dailyCap:          200e6,
            policyVersion:     1
        });

        vm.startPrank(owner);
        address[] memory targets = new address[](2);
        targets[0] = address(bonzo);
        targets[1] = address(saucer);
        address[] memory keys = new address[](1);
        keys[0] = deviceKey;
        guard = new GuardianGuard(calliopeAddr, targets, keys, policy);
        vm.stopPrank();

        MockScheduleService mock = new MockScheduleService();
        vm.etch(SCHEDULE_SVC, address(mock).code);
        usdc.mint(address(guard), 1000e6);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    function _signApproval(
        GuardianGuard.ActionType action,
        address asset,
        uint256 amount,
        address target,
        uint256 nonce,
        uint256 expiry
    ) internal view returns (bytes memory) {
        bytes32 structHash = keccak256(abi.encode(
            guard.APPROVAL_TYPEHASH(),
            address(guard), uint8(action), asset, amount, target, nonce, expiry
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", guard.DOMAIN_SEPARATOR(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(devicePk, digest);
        return abi.encodePacked(r, s, v);
    }

    function _exec(
        GuardianGuard.ActionType action,
        uint256 amount,
        address target,
        bytes32 decisionHash,
        bytes memory approvalSig,
        uint256 nonce,
        uint256 expiry
    ) internal {
        guard.execute(GuardianGuard.ExecuteParams({
            action:       action,
            asset:        address(usdc),
            amount:       amount,
            target:       target,
            extraData:    "",
            decisionHash: decisionHash,
            approvalSig:  approvalSig,
            deviceKey:    deviceKey,
            walletSig:    "",
            nonce:        nonce,
            expiry:       expiry
        }));
    }

    // ── 1: small repay — no approval needed ──────────────────────────────────

    function test_SmallRepay_NoApprovalNeeded() public {
        vm.prank(calliopeAddr);
        _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256("d1"), "", 0, 0);
        assertEq(bonzo.lastRepayAmount(), 5e6);
    }

    // ── 2: medium repay — device-key approval required ────────────────────────

    function test_MediumRepay_RequiresApproval() public {
        uint256 nonce  = 0;
        uint256 expiry = block.timestamp + 300;
        bytes memory sig = _signApproval(
            GuardianGuard.ActionType.REPAY, address(usdc), 20e6, address(bonzo), nonce, expiry
        );
        vm.prank(calliopeAddr);
        _exec(GuardianGuard.ActionType.REPAY, 20e6, address(bonzo), keccak256("d2"), sig, nonce, expiry);
        assertEq(bonzo.lastRepayAmount(), 20e6);
        assertEq(guard.nonces(deviceKey), 1);
    }

    // ── 3: missing approval → revert ─────────────────────────────────────────

    function test_MissingApproval_Reverts() public {
        vm.prank(calliopeAddr);
        vm.expectRevert("approval sig required");
        _exec(GuardianGuard.ActionType.REPAY, 20e6, address(bonzo), keccak256("dx"), "", 0, block.timestamp + 300);
    }

    // ── 4: unknown target → revert ────────────────────────────────────────────

    function test_UnknownTarget_Reverts() public {
        vm.prank(calliopeAddr);
        vm.expectRevert("target not permitted");
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.REPAY, asset: address(usdc), amount: 5e6,
            target: makeAddr("unknown"), extraData: "", decisionHash: keccak256("dy"),
            approvalSig: "", deviceKey: deviceKey, walletSig: "", nonce: 0, expiry: 0
        }));
    }

    // ── 5: exceeds per-action cap → revert ───────────────────────────────────

    function test_ExceedsPerActionCap_Reverts() public {
        vm.prank(calliopeAddr);
        vm.expectRevert("exceeds per-action cap");
        _exec(GuardianGuard.ActionType.REPAY, 60e6, address(bonzo), keccak256("dz"), "", 0, 0);
    }

    // ── 6: daily cap → revert once reached ───────────────────────────────────

    function test_DailyCap_Reverts() public {
        for (uint i; i < 40; i++) {
            vm.prank(calliopeAddr);
            _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256(abi.encode("cap", i)), "", 0, 0);
        }
        vm.prank(calliopeAddr);
        vm.expectRevert("daily cap reached");
        _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256("over"), "", 0, 0);
    }

    // ── 7: timed proposal — auto-executes after 60 s ─────────────────────────

    function test_TimedProposal_AutoExecutes() public {
        vm.prank(calliopeAddr);
        uint256 pid = guard.proposeTimed(
            GuardianGuard.ActionType.REPAY,
            address(usdc), 5e6, address(bonzo), "",
            keccak256("timed-1")
        );
        vm.warp(block.timestamp + 61);
        vm.prank(calliopeAddr);
        guard.runTimed(pid);
        assertEq(bonzo.lastRepayAmount(), 5e6);
        (, , , , , , , bool executed, ) = guard.proposals(pid); // action,asset,amount,target,extraData,executeAfter,scheduleAddress,executed,cancelled
        assertTrue(executed);
    }

    // ── 8: timed proposal — cancelled before execution ────────────────────────

    function test_TimedProposal_Cancelled() public {
        vm.prank(calliopeAddr);
        uint256 pid = guard.proposeTimed(
            GuardianGuard.ActionType.REPAY,
            address(usdc), 5e6, address(bonzo), "",
            keccak256("timed-2")
        );
        vm.prank(owner);
        guard.cancel(pid);
        vm.warp(block.timestamp + 61);
        vm.prank(calliopeAddr);
        vm.expectRevert("already settled");
        guard.runTimed(pid);
    }

    // ── 9: timed proposal too large → revert ─────────────────────────────────

    function test_TimedProposal_TooLarge_Reverts() public {
        vm.prank(calliopeAddr);
        vm.expectRevert("too large for timer");
        guard.proposeTimed(
            GuardianGuard.ActionType.REPAY,
            address(usdc), 15e6, address(bonzo), "",
            keccak256("timed-large")
        );
    }

    // ── 10: non-calliope cannot execute ──────────────────────────────────────

    function test_NonCalliope_Reverts() public {
        vm.prank(makeAddr("hacker"));
        vm.expectRevert("not calliope");
        _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256("hack"), "", 0, 0);
    }

    // ── 11: decision hash stored ──────────────────────────────────────────────

    function test_DecisionHashStored() public {
        bytes32 hash = keccak256("my-decision");
        vm.prank(calliopeAddr);
        _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), hash, "", 0, 0);
        assertEq(guard.decisionHashes(1), hash);
    }

    // ── 12: add collateral ────────────────────────────────────────────────────

    function test_AddCollateral() public {
        vm.prank(calliopeAddr);
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.ADD_COLLATERAL, asset: address(usdc), amount: 5e6,
            target: address(bonzo), extraData: "", decisionHash: keccak256("coll-1"),
            approvalSig: "", deviceKey: deviceKey, walletSig: "", nonce: 0, expiry: 0
        }));
        assertEq(bonzo.lastDepositAmount(), 5e6);
    }

    // ── 13: daily cap resets the next day ─────────────────────────────────────

    function test_DailyCap_ResetsNextDay() public {
        for (uint i; i < 40; i++) {
            vm.prank(calliopeAddr);
            _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256(abi.encode("today", i)), "", 0, 0);
        }
        vm.warp(block.timestamp + 1 days);
        vm.prank(calliopeAddr);
        _exec(GuardianGuard.ActionType.REPAY, 5e6, address(bonzo), keccak256("tomorrow"), "", 0, 0);
        assertEq(bonzo.lastRepayAmount(), 5e6);
    }

    // ── 14: swap goes through the V2 router with the guarded asset as path[0] ──

    function test_Swap_V2Router() public {
        address[] memory path = new address[](2);
        path[0] = address(usdc); path[1] = makeAddr("whbar");
        vm.prank(calliopeAddr);
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.SWAP, asset: address(usdc), amount: 3e6,
            target: address(saucer), extraData: abi.encode(path, uint256(1), block.timestamp + 60),
            decisionHash: keccak256("swap-1"), approvalSig: "", deviceKey: deviceKey, walletSig: "", nonce: 0, expiry: 0
        }));
        assertEq(saucer.lastAmountIn(), 3e6);
        assertEq(saucer.lastTo(), owner);
    }

    function test_Swap_WrongPath_Reverts() public {
        address[] memory path = new address[](2);
        path[0] = makeAddr("other"); path[1] = address(usdc);
        vm.prank(calliopeAddr);
        vm.expectRevert("bad swap path");
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.SWAP, asset: address(usdc), amount: 3e6,
            target: address(saucer), extraData: abi.encode(path, uint256(1), block.timestamp + 60),
            decisionHash: keccak256("swap-2"), approvalSig: "", deviceKey: deviceKey, walletSig: "", nonce: 0, expiry: 0
        }));
    }

    // ── 16: the network executes the schedule as the guard itself (HIP-1215) ──

    function test_TimedProposal_ExecutedBySchedule() public {
        vm.prank(calliopeAddr);
        uint256 pid = guard.proposeTimed(GuardianGuard.ActionType.REPAY, address(usdc), 3e6, address(bonzo), "", keccak256("sched"));
        vm.warp(block.timestamp + 61);
        vm.prank(address(guard));
        guard.runTimed(pid);
        assertEq(bonzo.lastRepayAmount(), 3e6);
    }

    function test_ReceivesHbarForScheduleFees() public {
        vm.deal(owner, 10 ether);
        vm.prank(owner);
        (bool ok, ) = payable(address(guard)).call{value: 5 ether}("");
        assertTrue(ok);
        assertEq(address(guard).balance, 5 ether);
    }
}
