/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { ethers } from "ethers";
import Swal from "sweetalert2";
import { getMoneySymbol, getTargetProvider } from "../../../utils/additionalFunc";
import { setLoading } from "../../../redux/slices/loadingSlice";
import { sendPaymentDetail, activateUserAccount } from "../../../api/user.api";
import { getCompanyWalletAddress } from "../../../api/currency.api";
import { MainContent } from "../../../constants/mainContent";

const InvestmentModal = ({ plan, onClose }) => {
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state?.isLoggedUser?.data);
  const [amount, setAmount] = useState(0);
  const MINIMUM_AMOUNT = 0.000001;

  const isStakingPlan = plan?.planType === "STAKING";

  useEffect(() => {
    if (isStakingPlan) {
      setAmount(10);
    } else {
      // Use plan min if it's higher than global minimum, otherwise use global minimum
      const initialAmount = plan?.min && plan.min > MINIMUM_AMOUNT ? plan.min : MINIMUM_AMOUNT;
      setAmount(initialAmount);
    }
  }, [plan, isStakingPlan]);

  const USDT_ADDRESS = import.meta.env.VITE_USDT_ADDRESS || "0x55d398326f99059fF775485246999027B3197955";
  const USDT_ABI = [
    "function allowance(address owner, address spender) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function balanceOf(address account) view returns (uint256)",
    "function decimals() view returns (uint8)",
  ];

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
        toast.error(`Staking amount must be in multiples of ${getMoneySymbol()}10 (e.g. 10, 20, 30)`);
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
      console.log("🚀 [Frontend] Starting payment process...");
      setIsLoading(true);
      dispatch(setLoading(true));

      const savedWalletType = sessionStorage.getItem("walletType") || "metamask";
      const targetProvider = getTargetProvider(savedWalletType) || window.ethereum;

      if (!targetProvider) {
        console.error("❌ [Frontend] Target wallet not detected");
        Swal.fire({
          icon: "error",
          title: "Wallet Not Found",
          text: `Please ensure your ${savedWalletType} wallet extension is installed and enabled.`,
        });
        throw new Error("Wallet provider not found.");
      }

      console.log(`🔌 [Frontend] Using provider for ${savedWalletType}...`);
      await targetProvider.request({ method: "eth_requestAccounts" });

      try {
        await targetProvider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x38" }],
        });
      } catch (switchError) {
        if (switchError.code === 4902) {
          try {
            await targetProvider.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: "0x38",
                  chainName: "Binance Smart Chain",
                  nativeCurrency: {
                    name: "BNB",
                    symbol: "BNB",
                    decimals: 18,
                  },
                  rpcUrls: ["https://bsc-dataseed1.binance.org/"],
                  blockExplorerUrls: ["https://bscscan.com/"],
                },
              ],
            });
          } catch (addError) {
            console.error("Error adding BSC network:", addError);
            throw new Error("Failed to add BSC network");
          }
        } else if (switchError.code === 4001) {
          throw new Error("Network switch rejected by user");
        }
      }

      const provider = new ethers.BrowserProvider(targetProvider);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      console.log("👤 [Frontend] Connected wallet address:", userAddress);
      console.log("👤 [Frontend] Registered user address:", userInfo?.account);

      if (userAddress.toLowerCase() !== userInfo?.account?.toLowerCase()) {
        console.error("❌ [Frontend] Wallet mismatch!");
        throw new Error("Please connect to the registered wallet.");
      }
      let recipientAddress = await getCompanyWalletAddress();
      if (!recipientAddress || !recipientAddress.startsWith("0x")) {
        recipientAddress = import.meta.env.VITE_WALLET_ADDRESS || "0x33444337143719E7AE4C0C92a65079E3cb988f8D";
      }
      recipientAddress = recipientAddress.trim();
      console.log("💰 [Frontend] Recipient address:", recipientAddress);

      if (!recipientAddress) {
        console.error("❌ [Frontend] Recipient address missing");
        toast.error("Please enter a recipient address");
        return;
      }

      const chainId = await targetProvider.request({
        method: "eth_chainId",
      });
      console.log("🔗 [Frontend] Current Chain ID:", chainId);

      if (chainId !== "0x38") {
        console.error("❌ [Frontend] Wrong network");
        throw new Error("Please connect to BSC network first");
      }

        console.log("📝 [Frontend] Creating USDT contract instance...");
        const usdtContract = new ethers.Contract(
          USDT_ADDRESS,
          USDT_ABI,
          signer
        );

        try {
          const decimals = await usdtContract.decimals();
          console.log(`Token decimals: ${decimals}`);
        } catch (error) {
          console.error("Error fetching USDT decimals:", error);
          throw new Error("Invalid USDT contract on BSC network");
        }

        console.log("💰 [Frontend] Checking USDT balance...");
        const balance = await usdtContract.balanceOf(userAddress);
        const amountInUSDT = ethers.parseUnits(amount.toString(), 18);
        console.log(`💰 [Frontend] Balance: ${ethers.formatUnits(balance, 18)} USDT, Required: ${amount} USDT`);

        if (balance < amountInUSDT) {
          console.error("❌ [Frontend] Insufficient balance");
          throw new Error("Insufficient USDT balance");
        }

        console.log("💸 [Frontend] Sending transfer transaction...");
        const tx = await usdtContract.transfer(recipientAddress, amountInUSDT);
        console.log("✅ [Frontend] Payment sent! Transaction hash:", tx.hash);
        console.log("⏳ [Frontend] Waiting for blockchain confirmation...");

        // Show non-closable loading state here

        await tx.wait();
        console.log("✅ [Frontend] Blockchain confirmed!");

        // Prepare data for backend
        const backendData = {
          packageId: !plan.isPlan ? plan._id : null,
          planId: plan._id,
          txnHash: tx.hash,
          amount,
          toWalletAddress: recipientAddress,
          fromWalletAddress: userAddress,
          // Staking fields - strictly true only for STAKING planType
          isStaked: Boolean(isStakingPlan),
          stakeLockPeriod: isStakingPlan ? Number(plan.lockPeriod || plan.duration || 360) : 0,
          stakeBonusPercent: isStakingPlan ? Number(plan.monthlyRoiMin || 6) : 0,
        };

        console.log("📤 [Frontend] Sending payment details to backend API 'sendPaymentDetail'...", backendData);

        // DIRECT BACKEND API CALL
        try {
          const response = await sendPaymentDetail(backendData);
          console.log("📥 [Frontend] Backend response received:", response);

          if (response?.success) {
            console.log("✅ [Frontend] Backend Verified & Database updated successfully!");

            // Activate user
            console.log("🔄 [Frontend] Calling activateUserAccount...");
            await activateUserAccount();
            console.log("✅ [Frontend] User activation call completed.");

            toast.success("Investment successful! Your account is now active.");
            onClose();
            setTimeout(() => window.location.reload(), 1500);
          } else {
            console.error("❌ [Frontend] Backend returned error:", response?.message);
            toast.error(response?.message || "Failed to save transaction. Contact support with hash: " + tx.hash);
          }
        } catch (apiError) {
          console.error("❌ [Frontend] API call failed completely:", apiError);
          toast.error("Transaction successful but failed to save. Contact support with hash: " + tx.hash);
        }
    } catch (error) {
      console.error("❌ [Frontend] Error during wallet connection or payment process:", error);
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text:
          error.message ||
          "Failed to connect wallet or complete payment. Please try again.",
      });
    } finally {
      console.log("🏁 [Frontend] Process finished, resetting loading state.");
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  if (!plan) return null;

  // Calculate the actual minimum (plan min or global minimum, whichever is higher)
  const actualMinimum = isStakingPlan ? 10 : (plan?.min && plan.min > MINIMUM_AMOUNT ? plan.min : MINIMUM_AMOUNT);
  const numberAmount = Number(amount);
  const isMultipleOfTen = numberAmount >= 10 && numberAmount % 10 === 0;
  const isAmountValid = isStakingPlan
    ? Boolean(amount && isMultipleOfTen)
    : Boolean(amount && numberAmount >= actualMinimum && (!plan?.max || plan.max === Infinity || numberAmount <= plan.max));

  const handleStepAmount = (delta) => {
    const current = Number(amount) || 0;
    const base = Math.floor(current / 10) * 10;
    const next = delta > 0 ? base + 10 : Math.max(10, (current % 10 === 0 ? current : base + 10) - 10);
    setAmount(next);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" style={{ pointerEvents: isLoading ? 'none' : 'auto' }}>
      <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-8 w-full max-w-md m-4 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-10 p-6 text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-bold text-white mb-2">Processing Transaction</h3>
            <p className="text-sm text-slate-300">Please do not close this window or refresh the page.</p>
            <p className="text-xs text-slate-400 mt-2">Waiting for Blockchain & Backend confirmation...</p>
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
                  1$ = 1 SafePal Coin (SFP) • Fixed Staking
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
                ? `Minimum Stake: ${actualMinimum} SFP (${getMoneySymbol()}${actualMinimum})`
                : `Minimum Investment: ${getMoneySymbol()}${actualMinimum}`}
            </span>
          </div>

          <div>
            <label className="text-sm text-slate-300 mb-2 block">
              {isStakingPlan
                ? `Stake SafePal Coin (1$ = 1 SFP, multiples of 10 SFP)`
                : `Investment Amount (${getMoneySymbol()})`}
            </label>
            <div className="flex items-center gap-2">
              {isStakingPlan && (
                <button
                  type="button"
                  onClick={() => handleStepAmount(-10)}
                  disabled={isLoading || numberAmount <= 10}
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
                placeholder={`Enter amount (minimum ${getMoneySymbol()}${actualMinimum})`}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 px-4 text-white text-lg text-center sm:text-left focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                onWheel={(e) => e.target.blur()}
                disabled={isLoading}
              />
              {isStakingPlan && (
                <button
                  type="button"
                  onClick={() => handleStepAmount(10)}
                  disabled={isLoading}
                  className="h-12 w-12 shrink-0 rounded-xl bg-amber-500 text-slate-950 text-xl font-bold hover:bg-amber-400 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  +
                </button>
              )}
            </div>
            {amount !== "" && numberAmount < actualMinimum && (
              <p className="text-red-400 text-xs mt-1.5">
                Minimum investment amount is {getMoneySymbol()}{actualMinimum}
              </p>
            )}
            {isStakingPlan && amount !== "" && numberAmount >= 10 && (
              <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-purple-500/15 border border-purple-400/30 text-xs">
                <span className="text-purple-200 font-semibold flex items-center gap-1.5">
                  <img src="/safepal-coin.jpeg" alt="SFP" className="w-4 h-4 rounded-full object-cover" />
                  {numberAmount} SafePal Coin (SFP)
                </span>
                <span className="text-amber-300 font-bold">
                  = {getMoneySymbol()}{numberAmount.toFixed(2)} USDT
                </span>
              </div>
            )}
            {isStakingPlan && amount !== "" && numberAmount >= 10 && numberAmount % 10 !== 0 && (
              <p className="text-red-400 text-xs mt-1.5">
                Coin stake must be in multiples of 10 SFP (e.g. 10, 20, 30 SFP)
              </p>
            )}
          </div>

          {/* Plan Info Card: Staking vs Trading */}
          {isStakingPlan ? (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                  <i className="fa-solid fa-lock text-amber-400"></i>
                  Fixed Staking Yield Plan
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {plan.lockPeriod || plan.duration} Days Lock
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
                  {amount || 0} SafePal Coin ({getMoneySymbol()}{amount || 0})
                </strong>{" "}
                in <strong className="text-white">{plan.title}</strong>. Your principal will remain{" "}
                <strong className="text-amber-300">locked for {plan.lockPeriod || plan.duration} days</strong>{" "}
                while monthly staking income is paid. Once the lock duration completes, you can withdraw principal after Admin approval.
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
              ? `Minimum ${isStakingPlan ? `${actualMinimum} SFP (${getMoneySymbol()}${actualMinimum})` : `${getMoneySymbol()}${actualMinimum}`} Required`
              : isStakingPlan
              ? `Stake ${amount} SFP (${getMoneySymbol()}${amount})`
              : `Confirm ${getMoneySymbol()}${amount}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvestmentModal;
