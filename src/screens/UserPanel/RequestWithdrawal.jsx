import React, { useEffect, useState } from "react";
import {
  Wallet,
  DollarSign,
  ArrowDownLeft,
  AlertCircle,
  CheckCircle,
  Copy,
  Coins,
  ShieldCheck,
  Lock,
  Unlock,
  Clock,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  verifyWithdrawalDetails,
  getAvailableIncomeBalance,
  getWithdrawalEligibility,
  getUserStakedInvestments,
} from "../../api/user.api";
import { setLoading } from "../../redux/slices/loadingSlice";
import { convertCurrency } from "../../utils/currencyConversion";
import RateBanner from "../../components/Global/RateBanner";

const RequestWithdrawal = () => {
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [incomeBalance, setIncomeBalance] = useState(0); // Available Income USDT balance
  const [principalStats, setPrincipalStats] = useState({
    availableAmount: 0,
    lockedStakedAmount: 0,
    pendingAdminApprovalAmount: 0,
    daysRemaining: 0,
  });
  const [myStakes, setMyStakes] = useState([]);
  const [withdrawalType, setWithdrawalType] = useState("Income"); // "Income" or "Principal"
  const [selectedCurrency, setSelectedCurrency] = useState("USDT"); // "USDT" or "SFP"
  const dispatch = useDispatch();

  const walletAddress = useSelector(
    (state) => state?.isLoggedUser?.data?.account
  );

  // Fetch available income + principal withdrawal eligibility
  const fetchWithdrawalData = async () => {
    try {
      const [balRes, eligRes, stakesRes] = await Promise.all([
        getAvailableIncomeBalance(),
        getWithdrawalEligibility(),
        getUserStakedInvestments(),
      ]);

      if (balRes?.success && balRes?.data) {
        setIncomeBalance(balRes.data.currentIncome || 0);
      }
      if (eligRes?.success && eligRes?.data?.principal) {
        const p = eligRes.data.principal;
        setPrincipalStats({
          availableAmount: Number(p.availableAmount || 0),
          lockedStakedAmount: Number(p.lockedStakedAmount || 0),
          pendingAdminApprovalAmount: Number(p.pendingAdminApprovalAmount || 0),
          daysRemaining: Number(p.daysRemaining || 0),
        });
      }
      if (stakesRes?.success && stakesRes?.data?.stakes) {
        setMyStakes(stakesRes.data.stakes);
      }
    } catch (error) {
      console.log("Error fetching withdrawal data:", error);
    }
  };

  useEffect(() => {
    fetchWithdrawalData();
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setAmount(value);
  };

  const activeBalanceUSDT =
    withdrawalType === "Principal"
      ? principalStats.availableAmount
      : incomeBalance;

  // Convert entered amount to USDT equivalent for validation
  const amountNumber = Number(amount) || 0;
  const isSfp = selectedCurrency === "SFP";
  const amountInUSDT = isSfp
    ? convertCurrency(amountNumber, "SafePalCoin", "USDT")
    : amountNumber;

  // Available balance in selected currency
  const availableInSelected = isSfp
    ? convertCurrency(activeBalanceUSDT, "USDT", "SafePalCoin")
    : activeBalanceUSDT;

  // Minimum required in selected currency (equivalent to $10 USDT)
  const minRequiredInSelected = isSfp
    ? convertCurrency(10, "USDT", "SafePalCoin")
    : 10;

  // 10% Admin Fee Calculation
  const adminFeePercent = 10;
  const adminFee = amountNumber > 0 ? (amountNumber * adminFeePercent) / 100 : 0;
  const netReceiveAmount = amountNumber > 0 ? amountNumber - adminFee : 0;

  const handleWithdrawalRequest = async () => {
    if (!amountNumber || amountNumber <= 0) {
      toast.error("Please enter a valid withdrawal amount.");
      return;
    }

    if (amountInUSDT < 10) {
      toast.error(
        `Minimum withdrawal amount is $10 (${isSfp ? `${minRequiredInSelected.toFixed(2)} SFP` : "10 USDT"}).`
      );
      return;
    }

    if (amountInUSDT > activeBalanceUSDT) {
      toast.error(
        withdrawalType === "Principal"
          ? "Requested amount exceeds your Admin-Approved unlocked principal."
          : "Withdrawal amount exceeds your available income balance."
      );
      return;
    }

    if (!walletAddress) {
      toast.error("No registered wallet address found for withdrawal.");
      return;
    }

    try {
      dispatch(setLoading(true));

      const payload = {
        amount: amountNumber,
        walletAddress,
        currency: isSfp ? "SafePalCoin" : "USDT",
        withdrawalType,
      };

      const res = await verifyWithdrawalDetails(payload);

      if (res?.success) {
        toast.success(
          res?.message || "Withdrawal request submitted! Funds will be sent after Admin approval."
        );
        setAmount("");
        await fetchWithdrawalData();
      } else {
        const errorMessage =
          res?.response?.data?.message ||
          res?.message ||
          res?.response?.data?.error ||
          "Withdrawal failed. Please try again.";
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error("Error in withdrawal request:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while processing withdrawal.";
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const copyToClipboard = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const setQuickAmount = (percent) => {
    if (availableInSelected <= 0) return;
    const calculated = (availableInSelected * percent) / 100;
    setAmount(calculated.toFixed(2));
  };

  const isAmountValid =
    amountNumber > 0 &&
    amountInUSDT >= 10 &&
    amountInUSDT <= activeBalanceUSDT;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="relative bg-gradient-to-br from-neutral-white via-neutral-gray-50 to-neutral-white border border-light rounded-3xl p-4 sm:p-8 shadow-large hover:shadow-green transition-all duration-500 overflow-hidden">
        {/* Background Ambient Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green/5 via-transparent to-accent-green/5 pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-l from-primary-green/10 via-transparent to-transparent rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="relative flex items-center gap-4 mb-6">
          <div className="p-4 bg-gradient-to-br from-primary-green/20 to-accent-green/20 border border-primary-green/30 rounded-2xl shadow-lg shadow-primary-green/10">
            <ArrowDownLeft className="w-8 h-8 text-primary-green" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-1">
              Withdrawal Request
            </h2>
            <p className="text-secondary text-sm">
              Instant withdrawal with 10% admin fee to your registered BSC wallet
            </p>
          </div>
        </div>

        {/* Live Exchange Rate Banner */}
        <RateBanner inline />

        {/* Withdrawal Type Selector: Income vs Unlocked Principal */}
        <div className="mt-6 mb-5">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Select Withdrawal Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setWithdrawalType("Income");
                setAmount("");
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                withdrawalType === "Income"
                  ? "border-emerald-500 bg-emerald-500/15 shadow-lg shadow-emerald-500/10"
                  : "border-slate-700/50 bg-slate-800/40 hover:border-emerald-500/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">Income Wallet</span>
                <Coins className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-emerald-400 font-extrabold text-lg mt-1">
                ${incomeBalance.toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Staking, Trading, Referral &amp; Level Income
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setWithdrawalType("Principal");
                setAmount("");
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                withdrawalType === "Principal"
                  ? "border-amber-500 bg-amber-500/15 shadow-lg shadow-amber-500/10"
                  : "border-slate-700/50 bg-slate-800/40 hover:border-amber-500/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">Staked Principal</span>
                {principalStats.availableAmount > 0 ? (
                  <Unlock className="w-4 h-4 text-amber-400" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-amber-300 font-extrabold text-lg mt-1">
                ${principalStats.availableAmount.toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Unlocks after maturity &amp; Admin approval
              </p>
            </button>
          </div>
        </div>

        {/* Staking Lock / Admin Approval Info Panel */}
        {(withdrawalType === "Principal" ||
          principalStats.lockedStakedAmount > 0 ||
          principalStats.pendingAdminApprovalAmount > 0) && (
          <div className="mb-6 p-4 rounded-2xl bg-slate-900/60 border border-amber-500/25 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Locked Staked Principal:
              </span>
              <span className="font-bold text-amber-300">
                ${principalStats.lockedStakedAmount.toFixed(2)}
                {principalStats.daysRemaining > 0 && ` (${principalStats.daysRemaining}d left)`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Lock Completed (Pending Admin Approval):
              </span>
              <span className="font-bold text-blue-300">
                ${principalStats.pendingAdminApprovalAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-700/50 pt-2">
              <span className="text-slate-200 font-semibold flex items-center gap-1.5">
                <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                Admin Approved (Ready to Withdraw):
              </span>
              <span className="font-bold text-emerald-400">
                ${principalStats.availableAmount.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* Available Balance Card */}
        <div className="relative my-6 p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              {withdrawalType === "Principal"
                ? "Admin-Approved Principal Balance"
                : "Available Income Balance"}
            </span>
            <div className="text-3xl font-extrabold text-emerald-400">
              ${activeBalanceUSDT.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-sm font-medium text-slate-400 ml-2">USDT</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              ≈ {convertCurrency(activeBalanceUSDT, "USDT", "SafePalCoin").toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} SFP
            </div>
          </div>
          <div className="flex sm:flex-col items-center sm:items-end gap-1">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              {activeBalanceUSDT >= 10 ? "Ready to Withdraw" : "Locked / Below $10"}
            </span>
            <span className="text-xs text-slate-400">Min. Withdrawal: $10</span>
          </div>
        </div>

        {/* Currency Selection */}
        <div className="mb-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-3">
            <Coins className="w-4 h-4 text-emerald-400" />
            Select Currency
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* USDT Option */}
            <button
              type="button"
              onClick={() => setSelectedCurrency("USDT")}
              className={`relative p-4 rounded-2xl border-2 transition-all duration-300 text-left ${
                selectedCurrency === "USDT"
                  ? "border-emerald-500 bg-emerald-500/15 shadow-lg shadow-emerald-500/10"
                  : "border-slate-700/50 bg-slate-800/40 hover:border-emerald-500/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedCurrency === "USDT"
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-slate-600"
                    }`}
                  >
                    {selectedCurrency === "USDT" && (
                      <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">USDT</div>
                    <div className="text-xs text-slate-400">Tether USD</div>
                  </div>
                </div>
                {selectedCurrency === "USDT" && (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                )}
              </div>
              <div className="mt-3 pt-2 border-t border-slate-700/40 flex justify-between items-center text-xs">
                <span className="text-slate-400">Network:</span>
                <span className="font-semibold text-emerald-400">BEP-20 (BSC)</span>
              </div>
            </button>

            {/* SFP Option */}
            <button
              type="button"
              onClick={() => setSelectedCurrency("SFP")}
              className={`relative p-4 rounded-2xl border-2 transition-all duration-300 text-left ${
                selectedCurrency === "SFP"
                  ? "border-purple-500 bg-purple-500/15 shadow-lg shadow-purple-500/10"
                  : "border-slate-700/50 bg-slate-800/40 hover:border-purple-500/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedCurrency === "SFP"
                        ? "border-purple-500 bg-purple-500"
                        : "border-slate-600"
                    }`}
                  >
                    {selectedCurrency === "SFP" && (
                      <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                    )}
                  </div>
                  <img
                    src="/safepal-coin.jpeg"
                    alt="SafePal Coin"
                    className="w-9 h-9 rounded-full object-cover border border-purple-400/50 shadow-[0_0_12px_rgba(168,85,247,0.45)]"
                  />
                  <div>
                    <div className="text-white font-bold text-lg">SFP</div>
                    <div className="text-xs text-slate-400">SafePal Coin</div>
                  </div>
                </div>
                {selectedCurrency === "SFP" && (
                  <CheckCircle className="w-5 h-5 text-purple-400" />
                )}
              </div>
              <div className="mt-3 pt-2 border-t border-slate-700/40 flex justify-between items-center text-xs">
                <span className="text-slate-400">Network:</span>
                <span className="font-semibold text-purple-400">BEP-20 (BSC)</span>
              </div>
            </button>
          </div>
        </div>

        {/* Withdrawal Amount Input */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Withdrawal Amount ({selectedCurrency})
            </label>
            <span className="text-xs text-slate-400">
              Min: <strong className="text-emerald-400">{isSfp ? `${minRequiredInSelected.toFixed(2)} SFP` : "$10 USDT"}</strong>
            </span>
          </div>

          <div className="relative">
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={handleChange}
              placeholder={`Enter amount (Minimum ${isSfp ? `${minRequiredInSelected.toFixed(2)} SFP` : "10 USDT"})`}
              className="remove-arrows w-full bg-slate-800/60 border border-slate-700/60 rounded-2xl py-4 px-5 text-white text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/60 transition-all duration-300"
              onKeyDown={(e) => ["ArrowUp", "ArrowDown", "e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
              onWheel={(e) => e.target.blur()}
              min="0"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-700/70 text-slate-200">
                {selectedCurrency}
              </span>
            </div>
          </div>

          {/* Quick Percentage Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setQuickAmount(pct)}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-800/60 border border-slate-700/60 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-emerald-500/40 transition-all"
              >
                {pct === 100 ? "MAX" : `${pct}%`}
              </button>
            ))}
          </div>

          {/* SFP to USDT conversion helper */}
          {amountNumber > 0 && isSfp && (
            <p className="text-xs text-purple-300/80 mt-2">
              ≈ ${amountInUSDT.toFixed(2)} USDT equivalent
            </p>
          )}
        </div>

        {/* Destination Wallet Address */}
        <div className="mb-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-3">
            <Wallet className="w-4 h-4 text-cyan-400" />
            Destination Wallet Address (BSC BEP-20)
          </label>
          <div className="relative">
            <input
              type="text"
              value={walletAddress || "Connecting wallet..."}
              disabled
              className="w-full bg-slate-800/40 border border-slate-700/40 rounded-2xl py-3.5 px-5 pr-12 text-slate-300 text-sm font-mono cursor-not-allowed"
            />
            <button
              type="button"
              onClick={copyToClipboard}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-700/50 rounded-xl transition-colors text-slate-400 hover:text-emerald-400"
              title="Copy wallet address"
            >
              {copied ? (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
            {copied && (
              <div className="absolute -top-7 right-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs px-2.5 py-0.5 rounded-lg">
                Copied!
              </div>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
            Funds will be transferred directly to this registered wallet on Binance Smart Chain.
          </p>
        </div>

        {/* Withdrawal Summary Box */}
        {amountNumber > 0 && (
          <div className="mb-6 p-5 bg-gradient-to-r from-slate-800/80 to-slate-900/80 border border-slate-700/70 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              Withdrawal Calculation Summary
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Withdrawal Type:</span>
                <span className="text-amber-300 font-semibold">{withdrawalType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Requested Amount:</span>
                <span className="text-white font-semibold">
                  {amountNumber.toFixed(2)} {selectedCurrency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Admin Charge (10%):</span>
                <span className="text-red-400 font-semibold">
                  -{adminFee.toFixed(2)} {selectedCurrency}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-700/60 pt-2.5 mt-2">
                <span className="text-slate-200 font-bold">You Will Receive:</span>
                <span className="text-emerald-400 font-extrabold text-lg">
                  {netReceiveAmount.toFixed(2)} {selectedCurrency}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-400 pt-1">
                <span>Destination:</span>
                <span className="font-mono text-cyan-300">
                  {walletAddress ? `${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}` : "—"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleWithdrawalRequest}
          disabled={!isAmountValid}
          className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 shadow-xl ${
            !isAmountValid
              ? "bg-slate-800/50 text-slate-500 cursor-not-allowed border border-slate-700/50"
              : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-[1.01] active:scale-[0.99] border border-emerald-400/30 cursor-pointer"
          }`}
        >
          <ArrowDownLeft className="w-5 h-5" />
          <span>
            {!amountNumber || amountNumber <= 0
              ? "Enter Withdrawal Amount"
              : amountInUSDT < 10
              ? `Minimum Withdrawal $10 (${isSfp ? `${minRequiredInSelected.toFixed(2)} SFP` : "10 USDT"})`
              : amountInUSDT > activeBalanceUSDT
              ? "Amount Exceeds Available Balance"
              : `Withdraw ${amountNumber.toFixed(2)} ${selectedCurrency}`}
          </span>
        </button>

        {/* Active Staked Deposits Breakdown */}
        {myStakes.length > 0 && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-900/50 border border-slate-700/50 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Your Staked Principal Status
            </h4>
            <div className="space-y-2">
              {myStakes.map((s) => (
                <div
                  key={s._id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-800/60 px-3 py-2 rounded-xl border border-white/5"
                >
                  <div>
                    <span className="font-semibold text-white">{s.planTitle}</span>
                    <span className="text-slate-400 ml-2">
                      ${Number(s.remainingPrincipal || 0).toFixed(2)} ({s.monthlyPercent}%/mo)
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      s.approvalStatus === "APPROVED"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : s.approvalStatus === "PENDING_APPROVAL"
                        ? "bg-blue-500/20 text-blue-300"
                        : s.approvalStatus === "WITHDRAWN"
                        ? "bg-slate-600/30 text-slate-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {s.approvalStatus === "APPROVED"
                      ? "Admin Approved"
                      : s.approvalStatus === "PENDING_APPROVAL"
                      ? "Completed - Waiting Admin Approval"
                      : s.approvalStatus === "WITHDRAWN"
                      ? "Withdrawn"
                      : `Locked (${s.daysRemaining}d left)`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Policy Badges */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-800/30 border border-slate-700/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Min. Withdrawal: <strong className="text-slate-200">$10</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            <span>Admin Fee: <strong className="text-slate-200">10%</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>Payout: <strong className="text-slate-200">Admin Manual Approval</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestWithdrawal;
