import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const getMoneySymbol = () => {
  return "$";
};

export const MIN_INVESTMENT_AMOUNT = 20;

export const maskMemberId = (memberId) => {
  if (!memberId || memberId.length <= 2) {
    return memberId;
  }

  const firstChar = memberId[0];
  const lastChar = memberId[memberId.length - 1];
  const maskedChars = "*".repeat(memberId.length - 2);

  return `${firstChar}${maskedChars}${lastChar}`;
};

export const maskWalletAddress = (walletAddress) => {
  if (!walletAddress || walletAddress.length < 10) {
    return walletAddress;
  }

  const firstFourChars = walletAddress.slice(0, 4);
  const lastFourChars = walletAddress.slice(-4);
  const maskedChars = " **** ".repeat(1);

  return `${firstFourChars}${maskedChars}${lastFourChars}`;
};
export const maskEmailAddress = (email) => {
  if (!email) return "";

  const [username, domain] = email.split("@");
  if (!domain) return email;

  if (username.length <= 2) {
    return `${username[0]}*@${domain}`;
  }

  const maskedUsername = username.slice(0, 2) + "*".repeat(2);
  return `${maskedUsername}@${domain}`;
};

export const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return null;
};

export const shareReferralCode = async (referralCode) => {
  const baseUrl = window.location.origin;
  const shareUrl =
    typeof referralCode === "string" && referralCode.startsWith("http")
      ? referralCode
      : `${baseUrl}/register?referral=${encodeURIComponent(referralCode)}`;

  const shareData = {
    title: "Invite to Our App",
    text: `Join ${MainContent.appName} with my referral code!`,
    url: shareUrl,
  };

  const isSecure =
    window.isSecureContext || window.location.hostname === "localhost";

  if (!isSecure) {
    alert(
      `Sharing is only supported on secure websites. Please copy manually: ${shareUrl}`
    );
    return;
  }

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      console.log("Shared successfully");
    } catch (error) {
      if (error.name !== "AbortError") {
        alert(`Failed to share: ${error.message}`);
      }
    }
  } else if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Link copied to clipboard! Paste it to share.");
    } catch {
      alert(`Failed to copy link. Please copy manually: ${shareUrl}`);
    }
  } else {
    alert(`Sharing not supported. Please copy this link: ${shareUrl}`);
  }
};

export const calculateProfitOrLoss = ({
  purchaseValue,
  currentValue,
  holdingToken,
}) => {
  const totalPurchaseCost = purchaseValue * holdingToken;
  const currentValueOfHolding = currentValue * holdingToken;
  const profitOrLoss = currentValueOfHolding - totalPurchaseCost;
  return profitOrLoss;
};

import axios from "axios";
import { ethers } from "ethers";
import { MainContent } from "../constants/mainContent";
export const fetchDataWithCache = async () => {
  const cacheKey = "cryptoData";
  const cacheTimeKey = "cryptoDataTimestamp";
  const cacheExpiry = 60 * 1000; // Cache for 1 minute

  const cachedData = localStorage.getItem(cacheKey);
  const cachedTime = localStorage.getItem(cacheTimeKey);

  const currentTime = new Date().getTime();

  // If cached data exists and is still valid, use it
  if (cachedData && cachedTime && currentTime - cachedTime < cacheExpiry) {
    console.log("Using cached data");
    return JSON.parse(cachedData);
  }

  try {
    // Fetch live data from API if cache is expired or not present
    const response = await axios.get(
      "https://api.coingecko.com/api/v3/coins/markets",
      {
        params: {
          vs_currency: "usd",
          // ids: 'bitcoin,binancecoin,ethereum',
          ids: "bitcoin,binancecoin,ethereum,dogecoin,ripple,litecoin",
          order: "market_cap_desc",
        },
      }
    );

    // Cache the response data and timestamp
    localStorage.setItem(cacheKey, JSON.stringify(response.data));
    localStorage.setItem(cacheTimeKey, currentTime.toString());

    console.log("Fetched live data");
    return response.data;
  } catch (error) {
    console.error("Error fetching live data:", error);
    // Return cached data in case of error (fallback)
    if (cachedData) {
      return JSON.parse(cachedData);
    }
    throw error;
  }
};

// Cache for announced EIP-6963 providers
const announcedProviders = new Map();

if (typeof window !== "undefined") {
  const registerAnnounced = (event) => {
    if (event?.detail?.info && event?.detail?.provider) {
      const { rdns, name } = event.detail.info;
      if (rdns) announcedProviders.set(rdns.toLowerCase(), event.detail.provider);
      if (name) announcedProviders.set(name.toLowerCase(), event.detail.provider);
    }
  };

  window.addEventListener("eip6963:announceProvider", registerAnnounced);
  try {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
  } catch (e) {
    // Ignore in SSR
  }
}

export const getTargetProvider = (walletType = "metamask") => {
  if (typeof window === "undefined") return null;

  try {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
  } catch (e) {
    // Ignore
  }

  const type = (walletType || "metamask").toLowerCase();
  const allProviders = Array.isArray(window.ethereum?.providers)
    ? window.ethereum.providers
    : [];

  const findAnnounced = (...keys) => {
    for (const key of keys) {
      const lower = key.toLowerCase();
      if (announcedProviders.has(lower)) return announcedProviders.get(lower);
      for (const [k, prov] of announcedProviders.entries()) {
        if (k.includes(lower)) return prov;
      }
    }
    return null;
  };

  switch (type) {
    case "safepal": {
      if (window.safepalProvider) return window.safepalProvider;
      if (window.safepal?.ethereum) return window.safepal.ethereum;
      const announced = findAnnounced("com.safepal", "safepal");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isSafePal || p.isSafePalWallet);
      if (fromList) return fromList;
      if (
        window.ethereum?.isSafePal ||
        navigator.userAgent.toLowerCase().includes("safepal")
      ) {
        return window.ethereum;
      }
      return null;
    }

    case "trustwallet": {
      if (window.trustwallet) return window.trustwallet;
      if (window.trustWallet?.ethereum) return window.trustWallet.ethereum;
      const announced = findAnnounced("com.trustwallet.app", "trust wallet", "trust");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isTrust || p.isTrustWallet);
      if (fromList) return fromList;
      if (window.ethereum?.isTrust || window.ethereum?.isTrustWallet) {
        return window.ethereum;
      }
      return null;
    }

    case "metamask": {
      const announced = findAnnounced("io.metamask", "metamask");
      if (announced) return announced;
      const fromList = allProviders.find(
        (p) =>
          p.isMetaMask &&
          !p.isSafePal &&
          !p.isTrust &&
          !p.isTokenPocket &&
          !p.isOkxWallet &&
          !p.isBitKeep &&
          !p.isCoinbaseWallet &&
          !p.isBraveWallet &&
          !p.isBinance
      );
      if (fromList) return fromList;
      if (
        window.ethereum?.isMetaMask &&
        !window.ethereum?.isSafePal &&
        !window.ethereum?.isTrust &&
        !window.ethereum?.isTokenPocket &&
        !window.ethereum?.isOkxWallet &&
        !window.ethereum?.isBitKeep
      ) {
        return window.ethereum;
      }
      return null;
    }

    case "tokenpocket": {
      if (window.tokenpocket?.ethereum) return window.tokenpocket.ethereum;
      const announced = findAnnounced("vip.mytokenpocket", "tokenpocket");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isTokenPocket);
      if (fromList) return fromList;
      if (window.ethereum?.isTokenPocket) return window.ethereum;
      return null;
    }

    case "okx": {
      if (window.okxwallet) return window.okxwallet;
      const announced = findAnnounced("com.okex.wallet", "okx");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isOkxWallet);
      if (fromList) return fromList;
      return null;
    }

    case "bitget": {
      if (window.bitkeep?.ethereum) return window.bitkeep.ethereum;
      const announced = findAnnounced("com.bitget.web3", "bitget", "bitkeep");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isBitKeep);
      if (fromList) return fromList;
      return null;
    }

    case "binanceweb3": {
      if (window.binancew3w?.ethereum) return window.binancew3w.ethereum;
      if (window.binance?.ethereum) return window.binance.ethereum;
      const announced = findAnnounced("binance");
      if (announced) return announced;
      const fromList = allProviders.find((p) => p.isBinance);
      if (fromList) return fromList;
      return null;
    }

    default:
      return window.ethereum || null;
  }
};

export const getWalletAddress = async (walletType = "metamask") => {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const walletDisplayNames = {
    metamask: "MetaMask",
    safepal: "SafePal",
    trustwallet: "Trust Wallet",
    tokenpocket: "Token Pocket",
    okx: "OKX Wallet",
    bitget: "Bitget Wallet",
    binanceweb3: "Binance Web3",
  };

  const displayName = walletDisplayNames[walletType.toLowerCase()] || "Wallet";
  const providerObj = getTargetProvider(walletType);

  if (!providerObj) {
    if (walletType.toLowerCase() === "metamask" && window.ethereum?.isSafePal) {
      throw new Error(
        "SafePal Wallet extension is currently overriding MetaMask in your browser. Please open SafePal extension Settings and turn OFF 'Set as default wallet' (or select SafePal to continue)."
      );
    }
    if (isMobile) {
      throw new Error(
        `Please open the ${displayName} app and visit this site using the in-app browser.`
      );
    } else {
      throw new Error(`${displayName} extension is not detected in your browser. Please install or enable it.`);
    }
  }

  try {
    await providerObj.request({ method: "eth_requestAccounts" });
    try {
      await providerObj.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x38" }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await providerObj.request({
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

    const provider = new ethers.BrowserProvider(providerObj);
    const signer = await provider.getSigner();
    const userAddress = await signer.getAddress();

    console.log(`Connected ${displayName} address:`, userAddress);

    return userAddress;
  } catch (error) {
    console.error("Wallet connection failed:", error);
    throw error;
  }
};
