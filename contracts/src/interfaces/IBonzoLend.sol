// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// Bonzo Lend is an Aave v2 fork on Hedera testnet.
// Lending pool: 0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2
interface IBonzoLend {
    function repay(
        address asset,
        uint256 amount,
        uint256 rateMode,   // 1 = stable, 2 = variable
        address onBehalfOf
    ) external returns (uint256);

    function deposit(
        address asset,
        uint256 amount,
        address onBehalfOf,
        uint16 referralCode
    ) external;

    function getUserAccountData(address user)
        external
        view
        returns (
            uint256 totalCollateralETH,
            uint256 totalDebtETH,
            uint256 availableBorrowsETH,
            uint256 currentLiquidationThreshold,
            uint256 ltv,
            uint256 healthFactor   // 1e18 = health factor of 1.0
        );
}
