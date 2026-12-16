import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AlertTriangle } from "lucide-react";
import { setLoading } from "../../../redux/slices/loadingSlice";
import { getPendingPayment, onPendingPaymentChange } from "../../../utils/pendingPayment";
import { verifyPendingPayment } from "../../../utils/usdtInvestment";

/** Shown while a sent USDT payment has not been added to the account yet. */
const PendingPaymentNotice = () => {
  const dispatch = useDispatch();
  const account = useSelector((state) => state?.isLoggedUser?.data?.account);
  const [pending, setPending] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const refresh = () => setPending(getPendingPayment(account));
    refresh();
    return onPendingPaymentChange(refresh);
  }, [account]);

  if (!pending) return null;

  const handleVerify = async () => {
    try {
      setVerifying(true);
      dispatch(setLoading(true));
      const response = await verifyPendingPayment(account);
      toast.success(response?.message || "Payment verified successfully.");
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setVerifying(false);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="mb-4 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-200">
          Your payment of {pending.details.amount} USDT is not verified yet
        </p>
        <p className="text-xs text-slate-300 break-all">Transaction: {pending.txnHash}</p>
        <p className="text-xs text-slate-400">Please do not pay again. Sign once to verify this payment.</p>
      </div>
      <button
        type="button"
        onClick={handleVerify}
        disabled={verifying}
        className="rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950 cursor-pointer disabled:opacity-60"
      >
        {verifying ? "Verifying..." : "Verify Payment"}
      </button>
    </div>
  );
};

export default PendingPaymentNotice;
