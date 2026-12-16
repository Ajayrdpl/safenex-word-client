import { ethers } from "ethers";
import { Axios } from "../constants/mainContent";
import { getTargetProvider, getWalletAddress } from "./additionalFunc";

const isRejected = (error) =>
  error?.code === "ACTION_REJECTED" || error?.code === 4001 || error?.info?.error?.code === 4001;

const post = async (url, body) => {
  try {
    const response = await Axios.post(url, body);
    return response.data.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || "Could not reach the server. Please try again.");
  }
};

/** Opens the wallet to sign `message`. Fails unless the connected account is `address`. */
const signMessage = async ({ message, address }) => {
  const walletType = sessionStorage.getItem("walletType") || "metamask";
  const provider = getTargetProvider(walletType) || window.ethereum;
  if (!provider) {
    throw new Error("Wallet not detected. Please open this site with your registered wallet.");
  }
  try {
    await provider.request({ method: "eth_requestAccounts" });
    const signer = await new ethers.BrowserProvider(provider).getSigner();
    if ((await signer.getAddress()).toLowerCase() !== address.toLowerCase()) {
      throw new Error("Please switch to your registered wallet and try again.");
    }
    return await signer.signMessage(message);
  } catch (error) {
    if (isRejected(error)) throw new Error("Signature cancelled. Please approve it in your wallet to continue.");
    throw error;
  }
};

/**
 * Connects the wallet and signs the one-time login or register message.
 * @param {"login"|"register"} purpose
 */
export const signWalletAuth = async ({ purpose, walletAddress, referral }) => {
  const { nonce, message } = await post("/user/auth/challenge", { purpose, walletAddress, referral });
  return { walletAddress, nonce, signature: await signMessage({ message, address: walletAddress }) };
};

export const connectWallet = async (walletType) => {
  const address = await getWalletAddress(walletType);
  sessionStorage.setItem("walletType", (walletType || "metamask").toLowerCase());
  return address;
};

/**
 * Signs an investment, withdrawal or transfer with the registered wallet.
 * `details` must be the same fields that are sent to the API with it.
 */
export const signWalletAction = async (purpose, details) => {
  const { nonce, message, walletAddress } = await post("/user/wallet-challenge", { purpose, details });
  return { nonce, signature: await signMessage({ message, address: walletAddress }) };
};
