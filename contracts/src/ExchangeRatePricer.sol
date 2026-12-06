// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title ExchangeRatePricer
 * @notice USD valuation (6 dec) for GuardianGuard's policy checks: USDC at $1, WHBAR at Hedera's
 *         network exchange rate (0x168). Any other asset reverts, so the guard cannot misprice it.
 */
contract ExchangeRatePricer {
    address public constant EXCHANGE_RATE = 0x0000000000000000000000000000000000000168;
    address public immutable usdc;
    address public immutable whbar;

    constructor(address _usdc, address _whbar) {
        usdc = _usdc;
        whbar = _whbar;
    }

    function toUsd(address asset, uint256 amount) external view returns (uint256) {
        if (asset == usdc) return amount;
        if (asset == whbar) {
            (bool ok, bytes memory res) = EXCHANGE_RATE.staticcall(
                abi.encodeWithSignature("tinybarsToTinycents(uint256)", amount)
            );
            require(ok && res.length >= 32, "exchange rate unavailable");
            return abi.decode(res, (uint256)) / 1e4;
        }
        revert("unpriced asset");
    }
}
