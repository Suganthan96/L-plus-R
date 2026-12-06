// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import {HbarLendingVault} from "../src/HbarLendingVault.sol";
import {ExchangeRatePricer} from "../src/ExchangeRatePricer.sol";
import {GuardianGuard} from "../src/GuardianGuard.sol";

// Test-only stand-ins for Hedera system contracts, which do not exist in the local EVM.
contract MockExchangeRate {
    // slot 0: tinycents per tinybar
    uint256 public rate;
    function tinybarsToTinycents(uint256 tinybars) external view returns (uint256) { return tinybars * rate; }
    function tinycentsToTinybars(uint256 tinycents) external view returns (uint256) { return tinycents / rate; }
}

contract MockHts {
    function associateToken(address, address) external pure returns (int64) { return 22; }
}

contract Token {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    function mint(address to, uint256 a) external { balanceOf[to] += a; }
    function approve(address s, uint256 a) external returns (bool) { allowance[msg.sender][s] = a; return true; }
    function transfer(address to, uint256 a) external returns (bool) { balanceOf[msg.sender] -= a; balanceOf[to] += a; return true; }
    function transferFrom(address f, address to, uint256 a) external returns (bool) {
        allowance[f][msg.sender] -= a; balanceOf[f] -= a; balanceOf[to] += a; return true;
    }
}

contract HbarLendingVaultTest is Test {
    address constant RATE = 0x0000000000000000000000000000000000000168;
    address constant HTS  = 0x0000000000000000000000000000000000000167;

    HbarLendingVault vault;
    Token usdc;
    address owner = makeAddr("owner");
    address alice = makeAddr("alice");
    address liquidator = makeAddr("liquidator");

    // 1 HBAR = 1e8 tinybars. Rate 5 tinycents/tinybar → 1 HBAR = 5e8 tinycents = 5 cents = $0.05.
    function setRate(uint256 tinycentsPerTinybar) internal { vm.store(RATE, bytes32(0), bytes32(tinycentsPerTinybar)); }

    function setUp() public {
        vm.etch(RATE, address(new MockExchangeRate()).code);
        vm.etch(HTS, address(new MockHts()).code);
        setRate(5);
        usdc = new Token();
        vm.prank(owner);
        vault = new HbarLendingVault(address(usdc));
        vault.associate();

        usdc.mint(owner, 100e6);
        vm.startPrank(owner);
        usdc.approve(address(vault), 100e6);
        vault.supplyLiquidity(100e6);
        vm.stopPrank();

        vm.deal(alice, 1_000e8);
    }

    function test_PriceFromExchangeRate() public view {
        assertEq(vault.hbarToUsd(100e8), 5e6);   // 100 HBAR at $0.05 = $5
        assertEq(vault.usdToHbar(5e6), 100e8);
    }

    function test_BorrowWithinLtv() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);   // $10 collateral
        vault.borrow(7e6);                               // 70% < 75% LTV
        vm.stopPrank();
        assertEq(usdc.balanceOf(alice), 7e6);
        (uint256 c, uint256 d,,,, uint256 hf) = vault.getUserAccountData(alice);
        assertEq(c, 10e6);
        assertEq(d, 7e6);
        assertEq(hf, uint256(10e6) * 8000 * 1e18 / (7e6 * 10000)); // ≈1.142
    }

    function test_BorrowOverLtv_Reverts() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);
        vm.expectRevert("exceeds LTV");
        vault.borrow(8e6);
        vm.stopPrank();
    }

    function test_PriceDropMakesUnhealthy_ThenLiquidate() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);
        vault.borrow(7e6);
        vm.stopPrank();

        setRate(4); // HBAR falls to $0.04 → collateral $8, HF = 8*0.8/7 ≈ 0.914
        assertLt(vault.healthFactor(alice), 1e18);

        usdc.mint(liquidator, 10e6);
        vm.startPrank(liquidator);
        usdc.approve(address(vault), 10e6);
        vault.liquidate(alice, 10e6);                    // capped at 50% of debt
        vm.stopPrank();

        assertEq(vault.debt(alice), 3.5e6);
        // seized = 3.5 USD at $0.04 = 87.5 HBAR, +5% = 91.875 HBAR
        assertEq(liquidator.balance, 91.875e8);
    }

    function test_HealthyPosition_CannotBeLiquidated() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);
        vault.borrow(5e6);
        vm.stopPrank();
        vm.expectRevert("position is healthy");
        vault.liquidate(alice, 1e6);
    }

    function test_WithdrawBlockedWhenUnhealthy() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);
        vault.borrow(7e6);
        vm.expectRevert("would be undercollateralised");
        vault.withdrawCollateral(30e8);
        vm.stopPrank();
    }

    function test_GuardianRepayAndAddCollateral() public {
        vm.startPrank(alice);
        vault.depositCollateral{value: 200e8}(alice);
        vault.borrow(7e6);
        vm.stopPrank();
        setRate(4);
        uint256 hfBefore = vault.healthFactor(alice);

        ExchangeRatePricer pricer = new ExchangeRatePricer(address(usdc), makeAddr("whbar"));
        address[] memory targets = new address[](1); targets[0] = address(vault);
        address[] memory keys = new address[](0);
        GuardianGuard.Policy memory pol = GuardianGuard.Policy(50e6, 5e6, 50e6, 200e6, 1);
        address calliope = makeAddr("calliope");
        vm.prank(alice);
        GuardianGuard guard = new GuardianGuard(calliope, targets, keys, pol);
        vm.prank(alice);
        guard.setPricer(address(pricer));
        usdc.mint(address(guard), 10e6);

        vm.prank(calliope);
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.REPAY, asset: address(usdc), amount: 2e6, target: address(vault),
            extraData: "", decisionHash: keccak256("rescue"), approvalSig: "", deviceKey: address(0),
            walletSig: "", nonce: 0, expiry: 0
        }));
        assertEq(vault.debt(alice), 5e6);
        assertGt(vault.healthFactor(alice), hfBefore);
        assertGe(vault.healthFactor(alice), 1e18);

        vm.prank(calliope);
        guard.execute(GuardianGuard.ExecuteParams({
            action: GuardianGuard.ActionType.ADD_COLLATERAL, asset: address(usdc), amount: 1e6, target: address(vault),
            extraData: "", decisionHash: keccak256("collateral"), approvalSig: "", deviceKey: address(0),
            walletSig: "", nonce: 0, expiry: 0
        }));
        assertEq(vault.usdcCollateral(alice), 1e6);
    }

    function test_PricerRejectsUnknownAsset() public {
        ExchangeRatePricer pricer = new ExchangeRatePricer(address(usdc), makeAddr("whbar"));
        assertEq(pricer.toUsd(makeAddr("whbar"), 100e8), 5e6);
        vm.expectRevert("unpriced asset");
        pricer.toUsd(makeAddr("random"), 1);
    }
}
