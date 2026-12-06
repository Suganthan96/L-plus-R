// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IERC20T {
    function transfer(address, uint256) external returns (bool);
    function transferFrom(address, address, uint256) external returns (bool);
    function balanceOf(address) external view returns (uint256);
}
interface IBtcFeed { function latest() external view returns (uint256); }

/// @notice BTC-backed loans on Tachi: tBTC (8 dec) collateral, tUSD (6 dec) debt, valued by BtcPriceFeed.
///         Same deposit / repay / getUserAccountData shape as the Hedera vault so one guard design fits both.
contract BtcLoanVault {
    uint256 public constant LTV_BPS = 7_000;
    uint256 public constant LIQ_THRESHOLD_BPS = 8_000;
    uint256 public constant LIQ_BONUS_BPS = 10_500;
    uint256 public constant CLOSE_FACTOR_BPS = 5_000;

    address public immutable tbtc;
    address public immutable tusd;
    address public immutable feed;
    address public owner;

    mapping(address => uint256) public collateral; // tBTC, 8 dec
    mapping(address => uint256) public debt;       // tUSD, 6 dec

    event Deposited(address indexed user, address indexed asset, uint256 amount);
    event Borrowed(address indexed user, uint256 amount, uint256 hf);
    event Repaid(address indexed user, address indexed payer, uint256 amount, uint256 hf);
    event Liquidated(address indexed user, address indexed by, uint256 repaid, uint256 seized);

    constructor(address _tbtc, address _tusd, address _feed) {
        tbtc = _tbtc; tusd = _tusd; feed = _feed; owner = msg.sender;
    }

    /// @notice USD (6 dec) value of tBTC (8 dec): amount × price(8 dec) / 1e10.
    function btcToUsd(uint256 sats) public view returns (uint256) {
        return (sats * IBtcFeed(feed).latest()) / 1e10;
    }

    function healthFactor(address u) public view returns (uint256) {
        if (debt[u] == 0) return type(uint256).max;
        return (btcToUsd(collateral[u]) * LIQ_THRESHOLD_BPS * 1e18) / (debt[u] * 10_000);
    }

    function getUserAccountData(address u) external view returns (
        uint256 totalCollateralUSD, uint256 totalDebtUSD, uint256 availableBorrowsUSD,
        uint256 currentLiquidationThreshold, uint256 ltv, uint256 hf
    ) {
        totalCollateralUSD = btcToUsd(collateral[u]);
        totalDebtUSD = debt[u];
        uint256 maxB = totalCollateralUSD * LTV_BPS / 10_000;
        availableBorrowsUSD = maxB > totalDebtUSD ? maxB - totalDebtUSD : 0;
        currentLiquidationThreshold = LIQ_THRESHOLD_BPS; ltv = LTV_BPS; hf = healthFactor(u);
    }

    function deposit(address asset, uint256 amount, address onBehalfOf, uint16) external {
        require(asset == tbtc, "only tBTC collateral");
        require(IERC20T(tbtc).transferFrom(msg.sender, address(this), amount), "transfer");
        collateral[onBehalfOf] += amount;
        emit Deposited(onBehalfOf, asset, amount);
    }

    function borrow(uint256 amount) external {
        uint256 nd = debt[msg.sender] + amount;
        require(nd * 10_000 <= btcToUsd(collateral[msg.sender]) * LTV_BPS, "exceeds LTV");
        debt[msg.sender] = nd;
        require(IERC20T(tusd).transfer(msg.sender, amount), "liquidity");
        emit Borrowed(msg.sender, amount, healthFactor(msg.sender));
    }

    function repay(address asset, uint256 amount, uint256, address onBehalfOf) external returns (uint256) {
        require(asset == tusd, "only tUSD");
        uint256 d = debt[onBehalfOf];
        require(d > 0, "no debt");
        uint256 paid = amount > d ? d : amount;
        require(IERC20T(tusd).transferFrom(msg.sender, address(this), paid), "transfer");
        debt[onBehalfOf] = d - paid;
        emit Repaid(onBehalfOf, msg.sender, paid, healthFactor(onBehalfOf));
        return paid;
    }

    function withdraw(uint256 sats) external {
        collateral[msg.sender] -= sats;
        require(healthFactor(msg.sender) >= 1e18, "undercollateralised");
        require(IERC20T(tbtc).transfer(msg.sender, sats), "transfer");
    }

    function liquidate(address u, uint256 amount) external {
        require(healthFactor(u) < 1e18, "healthy");
        uint256 maxR = debt[u] * CLOSE_FACTOR_BPS / 10_000;
        uint256 paid = amount > maxR ? maxR : amount;
        uint256 seize = (paid * 1e10 / IBtcFeed(feed).latest()) * LIQ_BONUS_BPS / 10_000;
        if (seize > collateral[u]) seize = collateral[u];
        require(IERC20T(tusd).transferFrom(msg.sender, address(this), paid), "transfer");
        debt[u] -= paid; collateral[u] -= seize;
        require(IERC20T(tbtc).transfer(msg.sender, seize), "transfer");
        emit Liquidated(u, msg.sender, paid, seize);
    }
}
