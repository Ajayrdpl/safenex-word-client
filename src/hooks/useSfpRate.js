import { useEffect, useState } from "react";
import { getCurrentRates } from "../utils/currencyConversion";

/**
 * Live SFP price for display. Re-renders when the price is refreshed.
 * Amounts in the app are stored in USD, so SFP is always usd / live price.
 */
export const useSfpRate = () => {
  const [price, setPrice] = useState(() => getCurrentRates().SFP_TO_USDT);

  useEffect(() => {
    const update = () => setPrice(getCurrentRates().SFP_TO_USDT);
    update();
    window.addEventListener("currencyRatesUpdated", update);
    return () => window.removeEventListener("currencyRatesUpdated", update);
  }, []);

  const hasRate = price > 0;

  /** "12.34 SFP" at the live price, or "— SFP" while there is no price */
  const sfpText = (usd, digits = 2) =>
    hasRate ? `${(Number(usd || 0) / price).toFixed(digits)} SFP` : "— SFP";

  /** "$5.00 (≈ 12.34 SFP)" */
  const usdWithSfp = (usd, digits = 2) =>
    `$${Number(usd || 0).toFixed(digits)} (≈ ${sfpText(usd, digits)})`;

  return { price, hasRate, sfpText, usdWithSfp };
};
