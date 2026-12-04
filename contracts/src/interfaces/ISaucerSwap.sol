// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// SaucerSwap V1 RouterV3 on Hedera testnet.
// Router: 0.0.19264 (EVM address resolved via mirror node)
// WHBAR:  0.0.15057
interface ISaucerSwap {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24  fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params)
        external
        payable
        returns (uint256 amountOut);

    function exactInput(
        bytes  calldata path,
        address recipient,
        uint256 deadline,
        uint256 amountIn,
        uint256 amountOutMinimum
    ) external payable returns (uint256 amountOut);
}
