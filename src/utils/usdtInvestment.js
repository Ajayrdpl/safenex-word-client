import { ethers } from "ethers";
import { getCompanyWalletAddress } from "../api/currency.api";
import { investInDollarBank, sendPaymentDetail } from "../api/user.api";
import { getTargetProvider, getWalletAddress } from "./additionalFunc";
import { getPendingPayment, setPendingPayment } from "./pendingPayment";
import { signWalletAction } from "./walletSignature";

const USDT_ADDRESS = import.meta.env.VITE_USDT_ADDRESS || "0x55d398326f99059fF775485246999027B3197955";
const USDT_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)",
];
const USDT_DECIMALS = 18; // USDT on BNB Smart Chain

const SUBMIT = { investment: sendPaymentDetail, "dollar-bank-invest": investInDollarBank };

const submitPayment = async (pending, proof) => {
  const body = { ...pending.details, txnHash: pending.txnHash, ...proof };
  for (let attempt = 1; ; attempt++) {
    const response = await SUBMIT[pending.purpose](body);
    if (response?.success) {
      setPendingPayment(null);
      return response;
    }
    const { status, message } = response || {};
    if (status === 409 && message === "Transaction already processed") {
      setPendingPayment(null);
      return { success: true, message: "Your payment has already been added." };
    }
    // 503: not confirmed on the blockchain yet. The signature is still valid, so just ask again.
    const canRetry = (status === 503 || !status) && attempt < 3;
    if (!canRetry) {
      throw new Error(
        `${message || "Your payment could not be verified."} Your payment is safe: use "Verify Payment" on this page to try again. Transaction hash: ${pending.txnHash}`
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
};

/**
 * Signs the investment, pays the USDT from the registered wallet, then has the server verify it.
 * Signing comes first, so nothing is paid if the user declines.
 */
export const investWithUsdt = async ({ purpose, details, account }) => {
  if (getPendingPayment(account)) {
    throw new Error("An earlier payment is still waiting to be verified. Please verify it first.");
  }

  // Connects the wallet and switches it to BNB Smart Chain
  const walletType = sessionStorage.getItem("walletType") || "metamask";
  const address = await getWalletAddress(walletType);
  if (address.toLowerCase() !== account?.toLowerCase()) {
    throw new Error("Please connect to the registered wallet.");
  }
  const provider = new ethers.BrowserProvider(getTargetProvider(walletType));
  if ((await provider.getNetwork()).chainId !== 56n) {
    throw new Error("Please switch your wallet to BNB Smart Chain first.");
  }

  const usdt = new ethers.Contract(USDT_ADDRESS, USDT_ABI, await provider.getSigner());
  const value = ethers.parseUnits(String(details.amount), USDT_DECIMALS);
  if ((await usdt.balanceOf(address)) < value) throw new Error("Insufficient USDT balance");

  const companyWallet = await getCompanyWalletAddress();
  const proof = await signWalletAction(purpose, details);

  let tx;
  try {
    tx = await usdt.transfer(companyWallet, value);
  } catch (error) {
    if (error?.code === "ACTION_REJECTED") throw new Error("Payment cancelled. No USDT was sent.");
    throw new Error(error?.shortMessage || "The payment could not be sent. No USDT was sent.");
  }

  let pending = { purpose, details, txnHash: tx.hash, account: account.toLowerCase() };
  setPendingPayment(pending);

  try {
    await tx.wait();
  } catch (error) {
    if (error?.code === "TRANSACTION_REPLACED" && !error.cancelled) {
      // The user sped the payment up in the wallet, so it has a new hash
      pending = { ...pending, txnHash: error.replacement.hash };
      setPendingPayment(pending);
    } else if (error?.code === "TRANSACTION_REPLACED" || error?.code === "CALL_EXCEPTION") {
      setPendingPayment(null);
      throw new Error("The payment failed on the blockchain. No USDT was sent.");
    }
    // Any other error is the connection: the server checks the payment itself
  }
  return submitPayment(pending, proof);
};

/** Verifies a payment left over from before. Needs a new signature, not a new payment. */
export const verifyPendingPayment = async (account) => {
  const pending = getPendingPayment(account);
  if (!pending) return null;
  const proof = await signWalletAction(pending.purpose, pending.details);
  return submitPayment(pending, proof);
};
