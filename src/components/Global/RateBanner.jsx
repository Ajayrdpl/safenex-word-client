import React, { useEffect, useState } from 'react';
import { getCurrentRates } from '../../utils/currencyConversion';

export default function RateBanner({ inline = false }) {
  const [rates, setRates] = useState(getCurrentRates());

  useEffect(() => {
    function onUpdate(e) {
      setRates(e.detail || getCurrentRates());
    }

    // Listen for global updates
    if (typeof window !== 'undefined') {
      window.addEventListener('currencyRatesUpdated', onUpdate);
    }

    // fallback: ensure we have the latest once mounted
    setRates(getCurrentRates());

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('currencyRatesUpdated', onUpdate);
      }
    };
  }, []);

  const sfp = rates?.SFP_TO_USDT ?? rates?.sfp_to_usdt ?? 0;
  const usdt = rates?.USDT_TO_SFP ?? rates?.usdt_to_sfp ?? 0;

  const containerClass = inline
    ? "relative sm:absolute sm:right-5 sm:top-5 z-20 mb-4 sm:mb-0 ml-auto w-full sm:w-auto sm:min-w-[185px] rounded-xl px-3.5 py-2.5 text-white text-[13px] border border-violet-400/20 bg-slate-900/75 sm:bg-white/[0.03] sm:text-right flex sm:block items-center justify-between gap-3"
    : "fixed right-3 top-20 z-50 rounded-xl px-3 py-2 text-white text-[13px] bg-black/75 backdrop-blur-md border border-violet-400/25";

  // Friendly display: show 1 SFP = $X and 1 USDT = Y SFP
  const oneSfpUsd = Number(sfp || 0);
  const oneUsdtSfp = Number(usdt || 0);

  return (
    <div className={containerClass} aria-live="polite">
      <div className="flex items-center sm:justify-end gap-1.5 font-bold sm:mb-1.5 shrink-0">
        <img
          src="/safepal-coin.jpeg"
          alt="SafePal Coin"
          className="w-5 h-5 rounded-full object-cover border border-purple-400/60"
        />
        <span>Rates</span>
      </div>
      <div className="text-right sm:text-right">
        <div className="text-xs sm:text-[13px] text-slate-300">
          <span className="text-[#9be7ff] font-bold">1 SFP</span> ≈ <span className="text-[#9be7ff] font-bold">{oneSfpUsd > 0 ? `$${oneSfpUsd.toFixed(6)}` : "—"}</span>
        </div>
        <div className="text-xs sm:text-[13px] text-slate-300">
          <span className="text-[#ffd28a] font-bold">1 USDT</span> ≈ <span className="text-[#ffd28a] font-bold">{oneUsdtSfp > 0 ? oneUsdtSfp.toFixed(6) : "—"} SFP</span>
        </div>
      </div>
    </div>
  );
}
