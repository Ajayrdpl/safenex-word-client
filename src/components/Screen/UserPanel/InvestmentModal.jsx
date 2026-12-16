/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import { getMoneySymbol } from "../../../utils/additionalFunc";
import { setLoading } from "../../../redux/slices/loadingSlice";
import { investWithUsdt } from "../../../utils/usdtInvestment";
import { useSfpRate } from "../../../hooks/useSfpRate";
import { MainContent } from "../../../constants/mainContent";

const InvestmentModal = ({ plan, onClose }) => {
  const dispatch = useDispatch();
  const { price, hasRate, sfpText } = useSfpRate();
  const userInfo = useSelector((state) => state?.isLoggedUser?.data);
  const [amount, setAmount] = useState(0);
  const MINIMUM_AMOUNT = 0.000001;

  const isStakingPlan = plan?.planType === "STAKING";
  const stakeMin = Math.max(10, Number(plan?.min) || 0);
  const stakeMax = Number(plan?.max) > 0 ? Number(plan.max) : Infinity;

  useEffect(() => {
    if (isStakingPlan) {
      setAmount(stakeMin);
    } else {
      // Use plan min if it's higher than global minimum, otherwise use global minimum
      const initialAmount = plan?.min && plan.min > MINIMUM_AMOUNT ? plan.min : MINIMUM_AMOUNT;
      setAmount(initialAmount);
    }
  }, [plan, isStakingPlan, stakeMin]);

  const handleChange = (e) => {
    const value = e.target.value;
    setAmount(value);
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleConnectAndPayment = async () => {
    const numberAmount = Number(amount);

    if (!amount || numberAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (plan?.planType === "STAKING") {
      if (numberAmount < 10 || numberAmount % 10 !== 0) {
        toast.error("Staking amount must be in multiples of $10 (e.g. $10, $20, $30)");
        return;
      }
      if (numberAmount < stakeMin || numberAmount > stakeMax) {
        toast.error(`This plan accepts $${stakeMin}${stakeMax === Infinity ? " and above" : ` to $${stakeMax}`}. Please choose the plan for your amount.`);
        return;
      }
    } else {
      // Determine the actual minimum (plan min or global minimum, whichever is higher)
      const actualMinimum = plan?.min && plan.min > MINIMUM_AMOUNT ? plan.min : MINIMUM_AMOUNT;

      if (numberAmount < actualMinimum) {
        toast.error(`Minimum investment amount is ${getMoneySymbol()}${actualMinimum}`);
        return;
      }

      // Check if amount exceeds plan max (if plan has max)
      if (plan?.max && plan.max !== Infinity && numberAmount > plan.max) {
        toast.error(`Maximum investment amount for this plan is ${getMoneySymbol()}${plan.max}`);
        return;
      }
    }
    try {
      setIsLoading(true);
      dispatch(setLoading(true));

      const response = await investWithUsdt({
        purpose: "investment",
        account: userInfo?.account,
        details: {
          amount: numberAmount,
          planId: plan.isPlan ? plan._id : null,
          packageId: plan.isPlan ? null : plan._id,
        },
      });

      toast.success(response?.message || "Investment successful! Your account is now active.");
      onClose();
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Investment Not Completed",
        text: error.message || "Failed to complete the payment. Please try again.",
      });
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  if (!plan) return null;

  // Calculate the actual minimum (plan min or global minimum, whichever is higher)
  const actualMinimum = isStakingPlan ? stakeMin : (plan?.min && plan.min > MINIMUM_AMOUNT ? plan.min : MINIMUM_AMOUNT);
  const numberAmount = Number(amount);
  const isMultipleOfTen = numberAmount >= 10 && numberAmount % 10 === 0;
  const isAmountValid = isStakingPlan
    ? Boolean(amount && isMultipleOfTen && numberAmount >= stakeMin && numberAmount <= stakeMax)
    : Boolean(amount && numberAmount >= actualMinimum && (!plan?.max || plan.max === Infinity || numberAmount <= plan.max));

  const handleStepAmount = (delta) => {
    const current = Number(amount) || 0;
    const base = Math.floor(current / 10) * 10;
    const next = delta > 0 ? base + 10 : Math.max(10, (current % 10 === 0 ? current : base + 10) - 10);
    setAmount(Math.min(stakeMax, Math.max(stakeMin, next)));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" style={{ pointerEvents: isLoading ? 'none' : 'auto' }}>
      <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-8 w-full max-w-md m-4 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-10 p-6 text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-bold text-white mb-2">Processing Transaction</h3>
            <p className="text-sm text-slate-300">Sign the request, then approve the USDT payment in your wallet. Please do not close this page.</p>
            <p className="text-xs text-slate-400 mt-2">The payment is verified on the blockchain. This can take a minute.</p>
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            {isStakingPlan && (
              <img
                src="/safepal-coin.jpeg"
                alt="SafePal Coin"
                className="w-11 h-11 rounded-full object-cover border-2 border-purple-400/60 shadow-[0_0_18px_rgba(139,92,246,0.55)] shrink-0"
              />
            )}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                {isStakingPlan ? "Stake SafePal Coin" : `Invest in ${MainContent.appName}`}
              </h2>
              {isStakingPlan && (
                <span className="text-[11px] font-semibold text-amber-300">
                  365-day staking, income paid in SFP
                </span>
              )}
            </div>
          </div>
          <button
            onClick={!isLoading ? onClose : undefined}
            className={`text-slate-400 hover:text-white text-xl ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isLoading}
          >
            <i className="fa-solid fa-times"></i>
          </button>
        </div>

        <div className="space-y-4">
          <div className="text-sm text-slate-400">
            <span className="font-semibold text-white">
              {isStakingPlan
                ? `Stake Range: $${stakeMin}${stakeMax === Infinity ? " & Above" : ` – $${stakeMax}`}`
                : `Minimum Investment: ${getMoneySymbol()}${actualMinimum}`}
            </span>
          </div>

          <div>
            <label className="text-sm text-slate-300 mb-2 block">
              {isStakingPlan
                ? "Stake Amount in $ (multiples of 10)"
                : `Investment Amount (${getMoneySymbol()})`}
            </label>
            <div className="flex items-center gap-2">
              {isStakingPlan && (
                <button
                  type="button"
                  onClick={() => handleStepAmount(-10)}
                  disabled={isLoading || numberAmount <= stakeMin}
                  className="h-12 w-12 shrink-0 rounded-xl bg-slate-900 border border-slate-700 text-white text-xl font-bold hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  −
                </button>
              )}
              <input
                type="number"
                step={isStakingPlan ? "10" : "any"}
                value={amount}
                onChange={handleChange}
                min={actualMinimum}
                placeholder={isStakingPlan ? `Enter amount (minimum $${actualMinimum})` : `Enter amount (minimum ${getMoneySymbol()}${actualMinimum})`}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 px-4 text-white text-lg text-center sm:text-left focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                onWheel={(e) => e.target.blur()}
                disabled={isLoading}
              />
              {isStakingPlan && (
                <button
                  type="button"
                  onClick={() => handleStepAmount(10)}
                  disabled={isLoading || numberAmount >= stakeMax}
                  className="h-12 w-12 shrink-0 rounded-xl bg-amber-500 text-slate-950 text-xl font-bold hover:bg-amber-400 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  +
                </button>
              )}
            </div>
            {amount !== "" && numberAmount < actualMinimum && (
              <p className="text-red-400 text-xs mt-1.5">
                {isStakingPlan ? `Minimum staking amount is $${actualMinimum}` : `Minimum investment amount is ${getMoneySymbol()}${actualMinimum}`}
              </p>
            )}
            {isStakingPlan && numberAmount > stakeMax && (
              <p className="text-red-400 text-xs mt-1.5">
                Maximum for this plan is ${stakeMax}. Please choose the plan for your amount.
              </p>
            )}
            {isStakingPlan && amount !== "" && numberAmount >= 10 && (
              <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-purple-500/15 border border-purple-400/30 text-xs">
                <span className="text-purple-200 font-semibold flex items-center gap-1.5">
                  <img src="/safepal-coin.jpeg" alt="SFP" className="w-4 h-4 rounded-full object-cover" />
                  ≈ {sfpText(numberAmount)}
                </span>
                <span className="text-amber-300 font-bold">
                  Payment: {numberAmount.toFixed(2)} USDT
                </span>
              </div>
            )}
            {isStakingPlan && amount !== "" && numberAmount >= 10 && numberAmount % 10 !== 0 && (
              <p className="text-red-400 text-xs mt-1.5">
                Stake must be in multiples of $10 (e.g. $10, $20, $30)
              </p>
            )}
          </div>

          {/* Plan Info Card: Staking vs Trading */}
          {isStakingPlan ? (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                  <i className="fa-solid fa-lock text-amber-400"></i>
                  SafePal Staking Plan
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  365 Days Lock
                </span>
              </div>
              <p className="text-xs text-emerald-300">
                💰 Monthly Staking Income:{" "}
                <strong>
                  {plan.monthlyRoiMin
                    ? `${plan.monthlyRoiMin}% / month`
                    : `${plan.dailyRoi}% daily`}
                </strong>
                {Number(plan.totalRoi) > 0 && (
                  <span className="text-amber-300 ml-1.5">(Total ~{plan.totalRoi}%)</span>
                )}
              </p>
            </div>
          ) : (
            <div className="p-3.5 bg-blue-500/10 border border-blue-500/30 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-blue-300 font-semibold flex items-center gap-1.5">
                  <i className="fa-solid fa-chart-line text-blue-400"></i>
                  Trading Income Plan
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                  Flexible Trading
                </span>
              </div>
              <p className="text-xs text-emerald-300">
                💰 Monthly Trading Income:{" "}
                <strong>
                  {plan.monthlyRoiMin
                    ? `${plan.monthlyRoiMin}%${plan.monthlyRoiMax && plan.monthlyRoiMax !== plan.monthlyRoiMin ? ` – ${plan.monthlyRoiMax}%` : ""} / month`
                    : `${plan.dailyRoi}% daily`}
                </strong>
              </p>
            </div>
          )}

          <div className="text-xs text-slate-400 p-3 bg-slate-900/50 rounded-lg leading-relaxed">
            {isStakingPlan ? (
              <>
                You are staking{" "}
                <strong className="text-purple-300">
                  ${amount || 0} (≈ {sfpText(amount)})
                </strong>{" "}
                in <strong className="text-white">{plan.title}</strong>. Your principal will remain{" "}
                <strong className="text-amber-300">locked for 365 days</strong>{" "}
                while monthly staking income is paid. Once the lock duration completes, you can withdraw your principal.
                <span className="block mt-2 text-slate-400">
                  You pay in USDT. SFP is shown at the live market price{hasRate ? ` (1 SFP = $${price.toFixed(4)})` : ""} and changes with the market. Staking income is paid in SFP.
                </span>
              </>
            ) : (
              <>
                You are investing{" "}
                <strong className="text-white">
                  {getMoneySymbol()}{amount || 0}
                </strong>{" "}
                in <strong className="text-white">{plan.title}</strong>. Returns are calculated based on monthly trading income.
              </>
            )}
          </div>

          <button
            onClick={handleConnectAndPayment}
            disabled={!isAmountValid || isLoading}
            className={`w-full p-3 rounded-xl font-semibold text-lg transition-all shadow-lg cursor-pointer ${!isAmountValid || isLoading
              ? "bg-slate-700 text-slate-400 cursor-not-allowed"
              : isStakingPlan
              ? "bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] text-white border border-cyan-300/40 hover:brightness-110 shadow-purple-600/30"
              : "bg-blue-600 text-white hover:bg-blue-500 shadow-blue-600/30"
              }`}
          >
            {isLoading ? 'Processing...' : (!isAmountValid
              ? isStakingPlan
                ? `Enter $${stakeMin}${stakeMax === Infinity ? "+" : ` – $${stakeMax}`} (multiples of 10)`
                : `Minimum ${getMoneySymbol()}${actualMinimum} Required`
              : isStakingPlan
              ? `Stake ≈ ${sfpText(amount)} · Pay ${amount} USDT`
              : `Confirm ${getMoneySymbol()}${amount}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvestmentModal;
