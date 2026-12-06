// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice BTC/USD on Tachi, which has no native oracle. A relayer posts the median of public market
///         sources; readers reject prices older than maxAge. 8 decimals (USD per BTC).
contract BtcPriceFeed {
    address public owner;
    address public relayer;
    uint256 public price;      // USD per BTC, 8 decimals
    uint256 public updatedAt;
    uint256 public maxAge = 1 hours;
    string public source;

    event PriceUpdated(uint256 price, uint256 updatedAt, string source);

    constructor(address _relayer) { owner = msg.sender; relayer = _relayer; }

    function setRelayer(address r) external { require(msg.sender == owner, "not owner"); relayer = r; }
    function setMaxAge(uint256 s) external { require(msg.sender == owner, "not owner"); maxAge = s; }

    function post(uint256 _price, string calldata _source) external {
        require(msg.sender == relayer, "not relayer");
        require(_price > 0, "zero price");
        price = _price; updatedAt = block.timestamp; source = _source;
        emit PriceUpdated(_price, block.timestamp, _source);
    }

    /// @notice Latest price; reverts if stale so nothing is valued on old data.
    function latest() external view returns (uint256) {
        require(price > 0 && block.timestamp - updatedAt <= maxAge, "stale price");
        return price;
    }
}
