import { Axios } from "../constants/mainContent";

/**
 * Fetch SFP price from backend
 * Backend route: GET /sfp-price?amount=1
 */
export const getSfpPrice = async (amount = 1) => {
  try {
    const response = await Axios.get(`/sfp-price`, { params: { amount } });
    return response.data;
  } catch (error) {
    console.error("getSfpPrice error:", error);
    return { success: false, message: error?.response?.data?.message || error.message || "API error" };
  }
};

let cachedCompanyWallet = null;

/**
 * Fetch company wallet address dynamically from backend API
 * Route: GET /company-wallet
 * Falls back to VITE_WALLET_ADDRESS or default
 */
export const getCompanyWalletAddress = async () => {
  try {
    const response = await Axios.get(`/company-wallet`);
    if (response?.data?.data?.walletAddress) {
      cachedCompanyWallet = response.data.data.walletAddress.trim();
      return cachedCompanyWallet;
    }
  } catch (error) {
    console.warn("Could not fetch company wallet from backend, using fallback:", error?.message || error);
  }
  return (
    cachedCompanyWallet ||
    import.meta.env.VITE_WALLET_ADDRESS ||
    "0x33444337143719E7AE4C0C92a65079E3cb988f8D"
  );
};
