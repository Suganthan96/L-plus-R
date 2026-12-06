// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import {TachiToken} from "../src/tachi/TachiToken.sol";
import {BtcPriceFeed} from "../src/tachi/BtcPriceFeed.sol";
import {BtcLoanVault} from "../src/tachi/BtcLoanVault.sol";
import {TachiGuard} from "../src/tachi/TachiGuard.sol";

contract TachiTest is Test {
    TachiToken tbtc; TachiToken tusd; BtcPriceFeed feed; BtcLoanVault vault; TachiGuard guard;
    address user = makeAddr("user");          // deployer/owner of the loan
    address calliope = makeAddr("calliope");
    uint256 devicePk = 0xA11CE; address device;

    function setUp() public {
        vm.chainId(0x54434849);
        device = vm.addr(devicePk);
        vm.startPrank(user);
        tbtc = new TachiToken("Tachi BTC", "tBTC", 8);
        tusd = new TachiToken("Tachi USD", "tUSD", 6);
        feed = new BtcPriceFeed(user);
        feed.post(100_000e8, "test");                       // $100,000 per BTC
        vault = new BtcLoanVault(address(tbtc), address(tusd), address(feed));
        guard = new TachiGuard(calliope, address(tusd), address(tbtc), address(vault), address(vault),
            TachiGuard.Policy(50e6, 5e6, 200e6, 1));
        guard.addDeviceKey(device);
        tusd.mint(address(vault), 1_000e6);                 // liquidity
        tbtc.mint(user, 1e8);
        tusd.mint(address(guard), 100e6);                   // rescue funds
        tbtc.approve(address(vault), type(uint256).max);
        vault.deposit(address(tbtc), 10_000, user, 0);      // 0.0001 BTC = $10
        vault.borrow(6.5e6);                                // HF = 10*0.8/6.5 = 1.23
        vm.stopPrank();
    }

    function test_HealthFactor() public view {
        assertApproxEqAbs(vault.healthFactor(user), 1.2307e18, 1e14);
    }

    function test_PriceDropAndSmallRescue() public {
        vm.prank(user); feed.post(85_000e8, "test");        // HF → 1.046
        vm.prank(calliope);
        guard.execute(TachiGuard.Action.REPAY, address(tusd), 2e6, address(vault), keccak256("d1"), "", address(0), 0, 0);
        assertEq(vault.debt(user), 4.5e6);
        assertGt(vault.healthFactor(user), 1.5e18);
        assertEq(guard.decisionHashes(1), keccak256("d1"));
    }

    function test_OversizeRejected() public {
        vm.prank(calliope);
        vm.expectRevert(TachiGuard.ExceedsPerActionCap.selector);
        guard.execute(TachiGuard.Action.REPAY, address(tusd), 60e6, address(vault), keccak256("d2"), "", address(0), 0, 0);
    }

    function test_AboveLimitNeedsDeviceApproval() public {
        vm.prank(calliope);
        vm.expectRevert(TachiGuard.BadDeviceOrNonce.selector);
        guard.execute(TachiGuard.Action.REPAY, address(tusd), 6e6, address(vault), keccak256("d3"), "", address(0), 0, block.timestamp + 60);

        uint256 expiry = block.timestamp + 60;
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", guard.DOMAIN_SEPARATOR(), keccak256(abi.encode(
            guard.APPROVAL_TYPEHASH(), address(guard), uint8(0), address(tusd), uint256(6e6), address(vault), uint256(0), expiry))));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(devicePk, digest);
        vm.prank(calliope);
        guard.execute(TachiGuard.Action.REPAY, address(tusd), 6e6, address(vault), keccak256("d3"), abi.encodePacked(r, s, v), device, 0, expiry);
        assertEq(vault.debt(user), 0.5e6);
    }

    function test_UnknownTargetRejected() public {
        vm.prank(calliope);
        vm.expectRevert(TachiGuard.TargetNotPermitted.selector);
        guard.execute(TachiGuard.Action.REPAY, address(tusd), 1e6, makeAddr("evil"), keccak256("d4"), "", address(0), 0, 0);
    }

    function test_StalePriceBlocksEverything() public {
        vm.warp(block.timestamp + 2 hours);
        vm.expectRevert("stale price");
        vault.healthFactor(user);
    }

    function test_Liquidation() public {
        vm.prank(user); feed.post(70_000e8, "test");        // HF 0.86
        vm.prank(user); tusd.mint(address(this), 10e6);
        tusd.approve(address(vault), 10e6);
        vault.liquidate(user, 10e6);
        assertEq(vault.debt(user), 3.25e6);
    }
}
