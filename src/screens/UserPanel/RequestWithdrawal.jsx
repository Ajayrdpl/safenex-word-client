import React, { useEffect, useState } from "react";
import {
  Wallet,
  DollarSign,
  ArrowDownLeft,
  AlertCircle,
  CheckCircle,
  Copy,
  Coins,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  verifyWithdrawalDetails,
  getAvailableIncomeBalance,
} from "../../api/user.api";
import { setLoading } from "../../redux/slices/loadingSlice";
import { set } from "lodash";
import { setWithdrawalAmount } from "../../redux/slices/withdrawalSlice";
import { convertCurrency, formatCurrency, getCurrentRates } from "../../utils/currencyConversion";
import RateBanner from '../../components/Global/RateBanner';

// Mock functions for demonstration
const getMoneySymbol = () => "$";

const RequestWithdrawal = () => {
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState(0);
  const [firstDepositDate, setFirstDepositDate] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState("USDT");
  const [penaltySettings, setPenaltySettings] = useState({
    earlyWithdrawalPenalty: 15,
    lateWithdrawalEnabled: false,
    lateWithdrawalPenalty: 0,
    withdrawalProcessingFee: 10
  });
  const dispatch = useDispatch();

  // Fetch available withdrawal amount and first deposit date from backend
  useEffect(() => {
    const fetchWithdrawalData = async () => {
      try {
        const res = await getAvailableIncomeBalance();
        if (res?.success && res?.data) {
          setWithdrawalAmount(res.data.currentIncome || 0);
          // Get first deposit date if available
          if (res.data.firstDepositDate) {
            setFirstDepositDate(new Date(res.data.firstDepositDate));
          }
        }
      } catch (error) {
        console.log("Error fetching withdrawal amount:", error);
      }
    };
    fetchWithdrawalData();
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setAmount(value);
  };

  const walletAddress = useSelector(
    (state) => state?.isLoggedUser?.data?.account
  ); // Replace with your actual wallet address source

  const handleWithdrawalRequest = async () => {
    // Convert amount to USDT for validation ONLY
    const amountInUSDT = selectedCurrency === "SafePalCoin"
      ? convertCurrency(Number(amount), "SafePalCoin", "USDT")
      : Number(amount);

    if (amountInUSDT < 1) {
      toast.error("Withdrawal Amount must be greater than $1.");
      return;
    }

    if (amountInUSDT > withdrawalAmount) {
      toast.error("Withdrawal amount exceeds your available balance.");
      return;
    }

    try {
      dispatch(setLoading(true));

      // Send the ORIGINAL amount user entered, let backend do the conversion
      const payload = {
        amount: Number(amount), // Send user's original input (3 SFP or 3 USDT)
        walletAddress,
        currency: selectedCurrency, // Tell backend which currency user selected
      };
      const res = await verifyWithdrawalDetails(payload);

      if (res?.success) {
        // Update withdrawal amount after successful withdrawal (using USDT amount)
        const withdrawalAmountAfterWithdrawal = withdrawalAmount - amountInUSDT;
        setWithdrawalAmount(withdrawalAmountAfterWithdrawal);

        toast.success(res?.message || "Withdrawal request submitted successfully");
        setAmount("");
      } else {
        const errorMessage = res?.response?.data?.message || res?.message || res?.response?.data?.error || "Something went wrong";
        toast.error(errorMessage);
      }
    } catch (error) {
      console.log("Error in withdrawal request:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Something went wrong";
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatAmount = (amt) => {
    return amt ? Number(amt).toLocaleString() : "0";
  };

  // Format amount with 2 decimal places for currency
  const formatCurrency = (amt) => {
    if (!amt || Number(amt) <= 0) return "0.00";
    return Number(amt).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const remainingAmount =
    withdrawalAmount - Number(amount) >= 0
      ? withdrawalAmount - Number(amount)
      : 0;

  // Calculate withdrawal processing fees (10% of withdrawal amount)
  const calculateProcessingFees = (withdrawalAmt) => {
    if (!withdrawalAmt || Number(withdrawalAmt) <= 0) return 0;
    return (Number(withdrawalAmt) * 10) / 100;
  };

  // Calculate net amount after processing fees deduction
  const calculateNetAmount = (withdrawalAmt) => {
    if (!withdrawalAmt || Number(withdrawalAmt) <= 0) return 0;
    const processingFees = calculateProcessingFees(withdrawalAmt);
    return Number(withdrawalAmt) - processingFees;
  };

  // Calculate days since first deposit
  const daysSinceDeposit = firstDepositDate
    ? Math.floor((Date.now() - firstDepositDate.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  // Calculate penalty
  const calculatePenalty = (withdrawalAmt) => {
    if (!withdrawalAmt || Number(withdrawalAmt) <= 0 || daysSinceDeposit === null) return 0;

    const amountNum = Number(withdrawalAmt);

    if (daysSinceDeposit < 30) {
      // EARLY WITHDRAWAL: < 30 days = 15% penalty
      return (amountNum * penaltySettings.earlyWithdrawalPenalty) / 100;
    } else if (penaltySettings.lateWithdrawalEnabled && daysSinceDeposit >= 30) {
      // LATE WITHDRAWAL: >= 30 days with admin penalty
      return (amountNum * penaltySettings.lateWithdrawalPenalty) / 100;
    }

    return 0;
  };

  // For display purposes: calculate in the selected currency
  // The amount variable already contains the value in the selected currency
  const displayAmount = Number(amount) || 0;
  const penalty = displayAmount ? calculatePenalty(displayAmount) : 0;
  const penaltyPercent = daysSinceDeposit !== null && daysSinceDeposit < 30
    ? penaltySettings.earlyWithdrawalPenalty
    : (penaltySettings.lateWithdrawalEnabled && daysSinceDeposit >= 30
      ? penaltySettings.lateWithdrawalPenalty
      : 0);
  const amountAfterPenalty = displayAmount ? displayAmount - penalty : 0;

  // Calculate processing fee on amount AFTER penalty
  const processingFees = amountAfterPenalty > 0 ? (amountAfterPenalty * penaltySettings.withdrawalProcessingFee) / 100 : 0;
  const netAmount = amountAfterPenalty - processingFees;

  const OtpModal = ({ show, onClose, onSubmit }) => {
    const [otp, setOtp] = useState("");

    const handleSubmit = async () => {
      try {
        dispatch(setLoading(true)); // Set loading state
        // Convert to USDT for backend
        const amountInUSDT = selectedCurrency === "SafePalCoin"
          ? convertCurrency(Number(amount), "SafePalCoin", "USDT")
          : Number(amount);
        const payload = {
          amount: amountInUSDT,
          otp,
          walletAddress,
          currency: selectedCurrency,
        };
        const res = await verifyWithdrawalDetails(payload);

        if (res?.success) {
          // Update withdrawal amount after successful withdrawal
          const withdrawalAmountAfterWithdrawal =
            withdrawalAmount - Number(amount);
          setWithdrawalAmount(withdrawalAmountAfterWithdrawal);

          setShowOtpModal(false);
          toast.success(
            res?.message || "Withdrawal request submitted successfully"
          );
          setAmount("");
          setOtp("");
        } else {
          const errorMessage = res?.response?.data?.message || res?.message || res?.response?.data?.error || "Something went wrong";
          toast.error(errorMessage);
        }
      } catch (error) {
        console.log("Error in withdrawal request:", error);
        const errorMessage = error?.response?.data?.message || error?.message || "Something went wrong";
        toast.error(errorMessage);
      } finally {
        dispatch(setLoading(false)); // Reset loading state
      }
    };

    if (!show) return null;

    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
        <div className="bg-slate-900 border border-blue-600 p-6 rounded-xl w-full max-w-sm shadow-2xl">
          <h2 className="text-white text-xl font-bold mb-4">Enter OTP</h2>
          <p className="text-slate-400 text-sm mb-4">
            An OTP has been sent to your registered email or phone number.
          </p>
          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6-digit OTP"
            className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
          />
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-700 text-white rounded hover:bg-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500"
            >
              Verify OTP
            </button>
          </div>
        </div>
      </div>
    );
  };

  const handleSubmit = async () => {
    try {
      dispatch(setLoading(true)); // Set loading state
      const payload = {
        amount: Number(amount),
        walletAddress,
        currency: selectedCurrency,
      };
      const res = await verifyWithdrawalDetails(payload);

      if (res?.success) {
        // Update withdrawal amount after successful withdrawal
        const withdrawalAmountAfterWithdrawal =
          withdrawalAmount - Number(amount);
        setWithdrawalAmount(withdrawalAmountAfterWithdrawal);

        setShowOtpModal(false);
        toast.success(
          res?.message || "Withdrawal request submitted successfully"
        );
        setAmount("");
      } else {
        const errorMessage = res?.response?.data?.message || res?.message || res?.response?.data?.error || "Something went wrong";
        toast.error(errorMessage);
      }
    } catch (error) {
      console.log("Error in withdrawal request:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Something went wrong";
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false)); // Reset loading state
    }
  };

  return (
    <>
      <div className="max-w-2xl mx-auto">
        <div className="relative bg-gradient-to-br from-neutral-white via-neutral-gray-50 to-neutral-white border border-light rounded-3xl p-8 shadow-large hover:shadow-green transition-all duration-500 overflow-hidden">
          {/* Background Effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary-green/5 via-transparent to-accent-green/5"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-l from-primary-green/10 via-transparent to-transparent rounded-full blur-3xl"></div>

          {/* Header */}
          <div className="relative flex items-center gap-4 mb-8">
            <div className="p-4 bg-gradient-to-br from-primary-green/20 to-accent-green/20 border border-primary-green/30 rounded-2xl shadow-lg shadow-primary-green/10">
              <ArrowDownLeft className="w-8 h-8 text-primary-green" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-primary mb-1">
                Withdrawal Request
              </h2>
              <p className="text-secondary">
                Withdraw your funds securely to your wallet
              </p>
            </div>
          </div>

          {/* Inline conversion rates inside the card */}
          <RateBanner inline />

          {/* Penalty Warning (if early withdrawal) */}
          {daysSinceDeposit !== null && daysSinceDeposit < 30 && (
            <div className="relative mb-6 p-5 bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-red-400 font-bold text-lg mb-2">
                    ⚠️ Early Withdrawal Penalty
                  </h4>
                  <p className="text-red-300 text-sm mb-3">
                    Your first deposit was made <strong>{daysSinceDeposit} days ago</strong>.
                    Withdrawing before 30 days incurs a <strong>{penaltySettings.earlyWithdrawalPenalty}% penalty</strong>.
                  </p>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-red-300">Days until penalty-free:</span>
                      <span className="text-red-400 font-bold text-lg">
                        {Math.max(0, 30 - daysSinceDeposit)} days
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Minimum Withdrawal Notice */}
          <div className="relative mb-8 p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <span className="text-amber-700 font-semibold">
                  Minimum Withdrawal: {getMoneySymbol()} 1
                </span>
                <p className="text-amber-600 text-sm mt-1">
                  Please ensure your withdrawal amount meets the minimum
                  requirement
                </p>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="relative space-y-6 mb-8">
            {/* Available Balance */}
            <div className="mb-2 text-sm text-secondary flex justify-between items-center">
              <span>Available to withdraw:</span>
              <span className="font-bold text-success">
                {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                {formatAmount(selectedCurrency === "SafePalCoin" ? convertCurrency(withdrawalAmount, "USDT", "SafePalCoin") : withdrawalAmount)}
              </span>
            </div>

            {/* Withdrawal Amount Input */}
            <div className="group">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
                <DollarSign className="w-4 h-4 text-green-400" />
                Withdrawal Amount ({selectedCurrency === "SafePalCoin" ? "SFP" : getMoneySymbol()})
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal" // helps mobile devices show number keyboard
                  value={amount}
                  onChange={handleChange}
                  placeholder={`Enter amount in ${selectedCurrency === "SafePalCoin" ? "SFP" : "USDT"}`}
                  className="remove-arrows w-full bg-slate-800/50 border border-slate-700/50 rounded-xl py-4 px-5 text-white text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500/50 transition-all duration-300 group-hover:border-blue-600/30"
                  onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                  onWheel={(e) => e.target.blur()}
                  min="0"
                />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                {amount && (
                  <div className="absolute right-5 top-1/2 -translate-y-1/2">
                    <span className="text-blue-400 font-bold text-sm">
                      {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                      {formatAmount(amount)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Remaining Balance */}
            {amount && (
              <div className="text-sm text-slate-400 flex justify-between items-center">
                <span>Remaining Balance:</span>
                <span
                  className={`font-semibold ${(selectedCurrency === "SafePalCoin" ? convertCurrency(Number(amount), "SafePalCoin", "USDT") : Number(amount)) > withdrawalAmount
                    ? "text-red-400"
                    : "text-yellow-400"
                    }`}
                >
                  {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                  {formatAmount(selectedCurrency === "SafePalCoin"
                    ? convertCurrency(withdrawalAmount, "USDT", "SafePalCoin") - Number(amount)
                    : remainingAmount)}
                </span>
              </div>
            )}

            {/* Currency Selection */}
            <div className="group mt-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
                <Coins className="w-4 h-4 text-purple-400" />
                Select Currency
              </label>
              <div className="grid grid-cols-2 gap-4">
                {/* USDT Option */}
                <button
                  type="button"
                  onClick={() => setSelectedCurrency("USDT")}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${selectedCurrency === "USDT"
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-slate-700/50 bg-slate-800/30 hover:border-blue-500/50"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedCurrency === "USDT"
                        ? "border-blue-500 bg-blue-500"
                        : "border-slate-600"
                        }`}>
                        {selectedCurrency === "USDT" && (
                          <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                        )}
                      </div>
                      <div className="text-left">
                        <div className="text-white font-bold">USDT</div>
                        <div className="text-xs text-slate-400">Tether USD</div>
                      </div>
                    </div>
                    {selectedCurrency === "USDT" && (
                      <CheckCircle className="w-5 h-5 text-blue-400" />
                    )}
                  </div>
                  {amount && selectedCurrency === "USDT" && (
                    <div className="mt-2 pt-2 border-t border-slate-700/50">
                      <div className="text-xs text-slate-400">≈ SFP {formatCurrency(convertCurrency(Number(amount), "USDT", "SafePalCoin"))}</div>
                    </div>
                  )}
                </button>

                {/* SafePalCoin Option */}
                <button
                  type="button"
                  onClick={() => setSelectedCurrency("SafePalCoin")}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${selectedCurrency === "SafePalCoin"
                    ? "border-purple-500 bg-purple-500/10"
                    : "border-slate-700/50 bg-slate-800/30 hover:border-purple-500/50"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedCurrency === "SafePalCoin"
                        ? "border-purple-500 bg-purple-500"
                        : "border-slate-600"
                        }`}>
                        {selectedCurrency === "SafePalCoin" && (
                          <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                        )}
                      </div>
                      <div className="text-left">
                        <div className="text-white font-bold">SFP</div>
                        <div className="text-xs text-slate-400">SafePal Coin</div>
                      </div>
                    </div>
                    {selectedCurrency === "SafePalCoin" && (
                      <CheckCircle className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                  {amount && selectedCurrency === "SafePalCoin" && (
                    <div className="mt-2 pt-2 border-t border-slate-700/50">
                      <div className="text-xs text-slate-400">≈ $ {formatCurrency(convertCurrency(Number(amount), "SafePalCoin", "USDT"))}</div>
                    </div>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Choose the currency you want to receive in your wallet
              </p>
            </div>

            {/* Wallet Address */}
            <div className="group mt-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
                <Wallet className="w-4 h-4 text-cyan-400" />
                Destination Wallet Address
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={walletAddress}
                  disabled
                  className="w-full bg-slate-800/30 border border-slate-700/30 rounded-xl py-4 px-5 pr-12 text-slate-300 text-sm font-mono cursor-not-allowed transition-all duration-300"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-700/50 rounded-lg transition-colors duration-200 group"
                  title="Copy address"
                >
                  {copied ? (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-slate-400 group-hover:text-blue-400" />
                  )}
                </button>

                {copied && (
                  <div className="absolute -top-8 right-0 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2 py-1 rounded-lg">
                    Copied!
                  </div>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Funds will be sent to this wallet address
              </p>
            </div>
          </div>

          {/* Withdrawal Summary */}
          {amount &&
            (selectedCurrency === "SafePalCoin"
              ? convertCurrency(Number(amount), "SafePalCoin", "USDT") >= 1 && convertCurrency(Number(amount), "SafePalCoin", "USDT") <= withdrawalAmount
              : Number(amount) >= 1 && Number(amount) <= withdrawalAmount
            ) && (
              <div className="relative mb-8 p-5 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Withdrawal Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Requested Amount:</span>
                    <span className="text-white font-semibold">
                      {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                      {formatAmount(amount)}
                    </span>
                  </div>

                  {penalty > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-red-300">
                          Penalty ({penaltyPercent}% - {daysSinceDeposit < 30 ? 'Early Withdrawal' : 'Late Withdrawal'}):
                        </span>
                        <span className="text-red-400 font-semibold">
                          -{selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                          {formatCurrency(penalty)}
                        </span>
                      </div>
                      <div className="flex justify-between bg-red-500/10 rounded px-2 py-1">
                        <span className="text-red-300 text-xs">After Penalty:</span>
                        <span className="text-red-200 font-semibold">
                          {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                          {formatCurrency(amountAfterPenalty)}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between">
                    <span className="text-slate-400">Processing Fee ({penaltySettings.withdrawalProcessingFee}%):</span>
                    <span className="text-orange-400 font-semibold">
                      -{selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                      {formatCurrency(processingFees)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Destination:</span>
                    <span className="text-cyan-400 font-mono text-xs">
                      {walletAddress.slice(0, 8)}...{walletAddress.slice(-6)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-slate-600/30 pt-2 mt-3">
                    <span className="text-slate-300 font-semibold">
                      You will receive:
                    </span>
                    <span className="text-green-400 font-bold text-lg">
                      {selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}
                      {formatCurrency(netAmount)}
                    </span>
                  </div>

                  {penalty > 0 && (
                    <div className="text-xs text-red-300/70 mt-2 italic">
                      💡 Wait {30 - daysSinceDeposit} more days to avoid the {penaltyPercent}% penalty
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* Submit Button */}
          <button
            onClick={handleWithdrawalRequest}
            disabled={
              !amount ||
              (selectedCurrency === "SafePalCoin"
                ? convertCurrency(Number(amount), "SafePalCoin", "USDT") < 1 || convertCurrency(Number(amount), "SafePalCoin", "USDT") > withdrawalAmount
                : Number(amount) < 1 || Number(amount) > withdrawalAmount
              )
            }
            className={`relative w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 overflow-hidden group ${!amount ||
              (selectedCurrency === "SafePalCoin"
                ? convertCurrency(Number(amount), "SafePalCoin", "USDT") < 1 || convertCurrency(Number(amount), "SafePalCoin", "USDT") > withdrawalAmount
                : Number(amount) < 1 || Number(amount) > withdrawalAmount
              )
              ? "bg-slate-700/50 text-slate-500 cursor-not-allowed border border-slate-600/30"
              : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98] border border-blue-500/30"
              }`}
          >
            <div className="relative flex items-center justify-center gap-3">
              <ArrowDownLeft className="w-5 h-5" />
              <span>
                {!amount || (selectedCurrency === "SafePalCoin"
                  ? convertCurrency(Number(amount), "SafePalCoin", "USDT") < 1
                  : Number(amount) < 1)
                  ? "Enter Valid Amount"
                  : (selectedCurrency === "SafePalCoin"
                    ? convertCurrency(Number(amount), "SafePalCoin", "USDT") > withdrawalAmount
                    : Number(amount) > withdrawalAmount)
                    ? "Amount Exceeds Balance"
                    : `Confirm Withdrawal ${selectedCurrency === "SafePalCoin" ? "SFP " : getMoneySymbol()}${formatAmount(
                      amount
                    )}`}
              </span>
            </div>
            {amount &&
              (selectedCurrency === "SafePalCoin"
                ? convertCurrency(Number(amount), "SafePalCoin", "USDT") >= 1 && convertCurrency(Number(amount), "SafePalCoin", "USDT") <= withdrawalAmount
                : Number(amount) >= 1 && Number(amount) <= withdrawalAmount
              ) && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-cyan-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
              )}
          </button>

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-slate-800/30 border border-slate-700/30 rounded-xl">
            <p className="text-xs text-slate-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <span>
                Instant Withdrawal,
                In 24 hours Once withdrawal is allowed.
              </span>
            </p>
          </div>
        </div>
      </div>
      {/* <OtpModal
        show={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        // onSubmit={handleOtpSubmit}
      /> */}
    </>
  );
};

export default RequestWithdrawal;
