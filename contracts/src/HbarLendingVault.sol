// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IERC20Min {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address who) external view returns (uint256);
}

/**
 * @title HbarLendingVault
 * @notice Small over-collateralised lending market on Hedera: HBAR (and USDC) collateral, USDC debt.
 *         HBAR is valued with Hedera's exchange-rate system contract (0x168), the network's own
 *         HBAR/USD rate. Exposes Bonzo/Aave-compatible deposit, repay and getUserAccountData so
 *         GuardianGuard can protect positions here exactly as it would on Bonzo Lend.
 * @dev    Amounts: HBAR in tinybars (8 dec, msg.value inside Hedera contracts), USDC and USD in 6 dec.
 *         No interest accrues; debt is principal only.
 */
contract HbarLendingVault {
    address public constant HTS_PRECOMPILE = 0x0000000000000000000000000000000000000167;
    address public constant EXCHANGE_RATE  = 0x0000000000000000000000000000000000000168;

    uint256 public constant LTV_BPS               = 7_500;  // max borrow vs collateral value
    uint256 public constant LIQ_THRESHOLD_BPS     = 8_000;  // health factor threshold
    uint256 public constant LIQ_BONUS_BPS         = 10_500; // liquidator receives 5% extra collateral
    uint256 public constant CLOSE_FACTOR_BPS      = 5_000;  // at most half the debt per liquidation

    address public immutable usdc;
    address public owner;

    mapping(address => uint256) public hbarCollateral; // tinybars
    mapping(address => uint256) public usdcCollateral; // 6 dec
    mapping(address => uint256) public debt;           // USDC, 6 dec
    uint256 public totalDebt;
    uint256 public totalUsdcCollateral;

    event Associated(int32 responseCode);
    event LiquiditySupplied(address indexed from, uint256 amount);
    event LiquidityWithdrawn(address indexed to, uint256 amount);
    event CollateralDeposited(address indexed user, address indexed asset, uint256 amount);
    event CollateralWithdrawn(address indexed user, address indexed asset, uint256 amount);
    event Borrowed(address indexed user, uint256 amount, uint256 healthFactor);
    event Repaid(address indexed user, address indexed payer, uint256 amount, uint256 healthFactor);
    event Liquidated(address indexed user, address indexed liquidator, uint256 repaid, uint256 seizedTinybars);

    modifier onlyOwner() { require(msg.sender == owner, "not owner"); _; }

    constructor(address _usdc) {
        usdc = _usdc;
        owner = msg.sender;
    }

    /// @notice Associate this contract with USDC so it can hold it (HTS requirement). Idempotent.
    function associate() external {
        (bool ok, bytes memory res) = HTS_PRECOMPILE.call(
            abi.encodeWithSignature("associateToken(address,address)", address(this), usdc)
        );
        int32 code = ok && res.length >= 32 ? abi.decode(res, (int32)) : int32(0);
        // 22 = SUCCESS, 194 = TOKEN_ALREADY_ASSOCIATED_TO_ACCOUNT
        require(ok && (code == 22 || code == 194), "HTS association failed");
        emit Associated(code);
    }

    // ── Pricing ──────────────────────────────────────────────────────────────

    /// @notice USD value (6 dec) of `tinybars`, at Hedera's network exchange rate.
    function hbarToUsd(uint256 tinybars) public view returns (uint256) {
        if (tinybars == 0) return 0;
        (bool ok, bytes memory res) = EXCHANGE_RATE.staticcall(
            abi.encodeWithSignature("tinybarsToTinycents(uint256)", tinybars)
        );
        require(ok && res.length >= 32, "exchange rate unavailable");
        return abi.decode(res, (uint256)) / 1e4; // tinycents → USD 6 dec (1 cent = 1e8 tinycents)
    }

    /// @notice Tinybars worth `usd6` USD (6 dec), at the network exchange rate.
    function usdToHbar(uint256 usd6) public view returns (uint256) {
        if (usd6 == 0) return 0;
        (bool ok, bytes memory res) = EXCHANGE_RATE.staticcall(
            abi.encodeWithSignature("tinycentsToTinybars(uint256)", usd6 * 1e4)
        );
        require(ok && res.length >= 32, "exchange rate unavailable");
        return abi.decode(res, (uint256));
    }

    function collateralUsd(address user) public view returns (uint256) {
        return hbarToUsd(hbarCollateral[user]) + usdcCollateral[user];
    }

    /// @notice 1e18 = 1.0. type(uint256).max when there is no debt.
    function healthFactor(address user) public view returns (uint256) {
        uint256 d = debt[user];
        if (d == 0) return type(uint256).max;
        return (collateralUsd(user) * LIQ_THRESHOLD_BPS * 1e18) / (d * 10_000);
    }

    /// @notice Bonzo/Aave-compatible view. Values are USD with 6 decimals.
    function getUserAccountData(address user)
        external
        view
        returns (
            uint256 totalCollateralUSD,
            uint256 totalDebtUSD,
            uint256 availableBorrowsUSD,
            uint256 currentLiquidationThreshold,
            uint256 ltv,
            uint256 hf
        )
    {
        totalCollateralUSD = collateralUsd(user);
        totalDebtUSD = debt[user];
        uint256 maxBorrow = (totalCollateralUSD * LTV_BPS) / 10_000;
        availableBorrowsUSD = maxBorrow > totalDebtUSD ? maxBorrow - totalDebtUSD : 0;
        currentLiquidationThreshold = LIQ_THRESHOLD_BPS;
        ltv = LTV_BPS;
        hf = healthFactor(user);
    }

    function availableLiquidity() public view returns (uint256) {
        return IERC20Min(usdc).balanceOf(address(this)) - totalUsdcCollateral;
    }

    // ── Liquidity (owner-funded pool) ───────────────────────────────────────────

    function supplyLiquidity(uint256 amount) external {
        _pull(msg.sender, amount);
        emit LiquiditySupplied(msg.sender, amount);
    }

    function withdrawLiquidity(uint256 amount) external onlyOwner {
        require(amount <= availableLiquidity(), "insufficient free liquidity");
        _push(msg.sender, amount);
        emit LiquidityWithdrawn(msg.sender, amount);
    }

    // ── Collateral ───────────────────────────────────────────────────────────

    function depositCollateral(address onBehalfOf) external payable {
        require(msg.value > 0, "no HBAR sent");
        hbarCollateral[onBehalfOf] += msg.value;
        emit CollateralDeposited(onBehalfOf, address(0), msg.value);
    }

    /// @notice Bonzo-compatible USDC collateral deposit (used by GuardianGuard ADD_COLLATERAL).
    function deposit(address asset, uint256 amount, address onBehalfOf, uint16) external {
        require(asset == usdc, "only USDC");
        require(amount > 0, "zero amount");
        _pull(msg.sender, amount);
        usdcCollateral[onBehalfOf] += amount;
        totalUsdcCollateral += amount;
        emit CollateralDeposited(onBehalfOf, asset, amount);
    }

    function withdrawCollateral(uint256 tinybars) external {
        require(tinybars <= hbarCollateral[msg.sender], "exceeds collateral");
        hbarCollateral[msg.sender] -= tinybars;
        require(healthFactor(msg.sender) >= 1e18, "would be undercollateralised");
        (bool ok, ) = payable(msg.sender).call{value: tinybars}("");
        require(ok, "HBAR transfer failed");
        emit CollateralWithdrawn(msg.sender, address(0), tinybars);
    }

    function withdrawUsdcCollateral(uint256 amount) external {
        require(amount <= usdcCollateral[msg.sender], "exceeds collateral");
        usdcCollateral[msg.sender] -= amount;
        totalUsdcCollateral -= amount;
        require(healthFactor(msg.sender) >= 1e18, "would be undercollateralised");
        _push(msg.sender, amount);
        emit CollateralWithdrawn(msg.sender, usdc, amount);
    }

    // ── Debt ─────────────────────────────────────────────────────────────────

    function borrow(uint256 amount) external {
        require(amount > 0, "zero amount");
        require(amount <= availableLiquidity(), "insufficient liquidity");
        uint256 newDebt = debt[msg.sender] + amount;
        require(newDebt * 10_000 <= collateralUsd(msg.sender) * LTV_BPS, "exceeds LTV");
        debt[msg.sender] = newDebt;
        totalDebt += amount;
        _push(msg.sender, amount);
        emit Borrowed(msg.sender, amount, healthFactor(msg.sender));
    }

    /// @notice Bonzo-compatible repay; anyone may repay on behalf of a borrower. Returns the amount repaid.
    function repay(address asset, uint256 amount, uint256, address onBehalfOf) external returns (uint256) {
        require(asset == usdc, "only USDC");
        uint256 d = debt[onBehalfOf];
        require(d > 0, "no debt");
        uint256 paid = amount > d ? d : amount;
        _pull(msg.sender, paid);
        debt[onBehalfOf] = d - paid;
        totalDebt -= paid;
        emit Repaid(onBehalfOf, msg.sender, paid, healthFactor(onBehalfOf));
        return paid;
    }

    /// @notice Repay up to half of an unhealthy position's debt and seize HBAR collateral plus a 5% bonus.
    function liquidate(address user, uint256 repayAmount) external {
        require(healthFactor(user) < 1e18, "position is healthy");
        uint256 maxRepay = (debt[user] * CLOSE_FACTOR_BPS) / 10_000;
        uint256 paid = repayAmount > maxRepay ? maxRepay : repayAmount;
        require(paid > 0, "nothing to repay");
        uint256 seize = (usdToHbar(paid) * LIQ_BONUS_BPS) / 10_000;
        if (seize > hbarCollateral[user]) seize = hbarCollateral[user];

        _pull(msg.sender, paid);
        debt[user] -= paid;
        totalDebt -= paid;
        hbarCollateral[user] -= seize;
        (bool ok, ) = payable(msg.sender).call{value: seize}("");
        require(ok, "HBAR transfer failed");
        emit Liquidated(user, msg.sender, paid, seize);
    }

    // ── Internal ─────────────────────────────────────────────────────────────

    function _pull(address from, uint256 amount) internal {
        require(IERC20Min(usdc).transferFrom(from, address(this), amount), "USDC transferFrom failed");
    }

    function _push(address to, uint256 amount) internal {
        require(IERC20Min(usdc).transfer(to, amount), "USDC transfer failed");
    }
}
