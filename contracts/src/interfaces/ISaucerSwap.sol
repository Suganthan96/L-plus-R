// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// SaucerSwap V1/V2 router (Uniswap V2 style) on Hedera testnet: 0x0000000000000000000000000000000000004b40
interface ISaucerSwap {
    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        address to,
        uint256 deadline
    ) external returns (uint256[] memory amounts);

    function getAmountsOut(uint256 amountIn, address[] calldata path) external view returns (uint256[] memory amounts);
}
