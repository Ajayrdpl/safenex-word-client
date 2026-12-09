/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";
import {
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ShieldCheck,
  ExternalLink,
  Coins,
  TrendingUp,
} from "lucide-react";
import { fetchSafePalLiveMarket } from "../../../api/extra.api";

const formatCompactUSD = (value) => {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num === 0) return "—";
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

const SafePalLiveMarketCard = ({
  totalInvestment = 0,
  currentIncome = 0,
  totalIncome = 0,
}) => {
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [usdInput, setUsdInput] = useState("100");

  const loadMarketData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const data = await fetchSafePalLiveMarket();
      setMarket(data);
      setError("");
    } catch (err) {
      setError(err?.message || "Unable to load live SafePal feed");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMarketData(false);
    const interval = setInterval(() => {
      loadMarketData(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [loadMarketData]);

  const change24h = market?.price_change_percentage_24h;
  const hasChange = change24h !== null && change24h !== undefined;
  const isPositive = Number(change24h || 0) >= 0;
  const liveMarketUsd = Number(market?.current_price || 0);
  const liveMarketInr =
    market?.inr_price !== null && market?.inr_price !== undefined
      ? Number(market.inr_price)
      : null;

  // User dashboard metrics in USD + live SafePal (SFP) market equivalent
  const investmentUsd = Number(totalInvestment || 0);
  const currentIncomeUsd = Number(currentIncome || 0);
  const totalIncomeUsd = Number(totalIncome || 0);
  const toLiveSfp = (usd) => (liveMarketUsd > 0 ? usd / liveMarketUsd : 0);

  const inputUsd = Number(usdInput || 0);
  const liveConvertedSfp =
    liveMarketUsd > 0 && Number.isFinite(inputUsd) && inputUsd >= 0
      ? inputUsd / liveMarketUsd
      : 0;

  const chartSeries = useMemo(() => {
    const prices = Array.isArray(market?.sparkline_7d) ? market.sparkline_7d : [];
    if (prices.length === 0) return [];
    const now = Date.now();
    const stepMs = (7 * 24 * 60 * 60 * 1000) / Math.max(prices.length - 1, 1);
    const points = prices.map((price, idx) => [
      Math.round(now - (prices.length - 1 - idx) * stepMs),
      Number(price),
    ]);
    return [{ name: "SFP / USD (Live)", data: points }];
  }, [market?.sparkline_7d]);

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "area",
        height: 170,
        background: "transparent",
        toolbar: { show: false },
        animations: { enabled: true, speed: 600 },
      },
      theme: { mode: "dark" },
      stroke: {
        curve: "smooth",
        width: 2.5,
        colors: [isPositive ? "#38BDF8" : "#F59E0B"],
      },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.42,
          opacityTo: 0.02,
          stops: [0, 95, 100],
          colorStops: [
            { offset: 0, color: isPositive ? "#7C3AED" : "#F59E0B", opacity: 0.45 },
            { offset: 100, color: "#0EA5E9", opacity: 0.02 },
          ],
        },
      },
      dataLabels: { enabled: false },
      grid: { borderColor: "rgba(139, 92, 246, 0.14)", strokeDashArray: 4 },
      xaxis: {
        type: "datetime",
        labels: {
          style: { colors: "#94A3B8", fontSize: "10px" },
          datetimeFormatter: { day: "dd MMM", hour: "HH:mm" },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          style: { colors: "#94A3B8", fontSize: "10px" },
          formatter: (val) => `$${Number(val).toFixed(4)}`,
        },
      },
      tooltip: {
        theme: "dark",
        x: { format: "dd MMM, HH:mm" },
        y: { formatter: (val) => `$${Number(val).toFixed(6)} USD` },
      },
    }),
    [isPositive]
  );

  const lastUpdatedText = market?.last_updated
    ? new Date(market.last_updated).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "Updating...";

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D0A22]/95 via-[#090B1A]/95 to-[#060913]/95 border border-violet-500/35 p-4 sm:p-6 shadow-[0_0_50px_rgba(124,58,237,0.18)]">
      {/* Ambient Brand Glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-600/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/15 blur-[100px]" />

      {/* Top Row: SafePal Coin Identity + Real Live Price */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-violet-500/20">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="relative shrink-0">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-violet-600/50 via-cyan-400/40 to-amber-400/40 blur-md animate-pulse" />
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal Coin (SFP)"
              className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-violet-400/70 shadow-[0_0_25px_rgba(139,92,246,0.65)]"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                SafePal Coin <span className="text-cyan-300">(SFP)</span>
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Market
              </span>
              {market?.market_cap_rank && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/20 text-violet-200 border border-violet-400/30">
                  Rank #{market.market_cap_rank}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                BNB Smart Chain (BEP-20)
              </span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span>Updated: {lastUpdatedText}</span>
              <a
                href="https://www.coingecko.com/en/coins/safepal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-400 hover:text-amber-300 transition-colors font-medium"
              >
                Verify Live Feed <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Real Live Market Price Pill + Refresh */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-r from-violet-950/70 via-slate-900/80 to-cyan-950/60 border border-cyan-400/30 px-4 py-2.5">
            <span className="block text-[10px] uppercase tracking-wider font-bold text-cyan-300">
              Live Market Price (1 SFP)
            </span>
            <span className="text-base sm:text-lg font-extrabold text-white">
              {loading
                ? "Syncing..."
                : liveMarketUsd > 0
                ? `$${liveMarketUsd.toFixed(6)}`
                : "Unavailable"}
              {liveMarketInr !== null && (
                <span className="text-xs font-semibold text-amber-300 ml-2">
                  (₹{liveMarketInr.toFixed(2)})
                </span>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => loadMarketData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 hover:bg-cyan-500/20 px-3.5 py-2.5 text-xs font-semibold text-cyan-300 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh live SafePal market price"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Syncing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 items-stretch">
        {/* Left Column: User Dashboard Portfolio + Live SFP Equivalent */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="rounded-2xl bg-white/[0.03] border border-violet-500/25 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" />
                Your Dashboard Portfolio
              </span>
              <span className="text-[10px] text-slate-400">
                1$ = 1 SFP Plan Unit
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#070614]/80 border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">Investment</p>
                <p className="text-sm sm:text-base font-extrabold text-cyan-300 mt-0.5">
                  ${investmentUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-slate-400">
                  {liveMarketUsd > 0 ? `≈ ${toLiveSfp(investmentUsd).toFixed(2)} SFP` : `${investmentUsd.toFixed(2)} SFP`}
                </p>
              </div>

              <div className="rounded-xl bg-[#070614]/80 border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">Wallet Balance</p>
                <p className="text-sm sm:text-base font-extrabold text-emerald-400 mt-0.5">
                  ${currentIncomeUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-slate-400">
                  {liveMarketUsd > 0 ? `≈ ${toLiveSfp(currentIncomeUsd).toFixed(2)} SFP` : `${currentIncomeUsd.toFixed(2)} SFP`}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#070614]/80 border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">Total Earned</p>
                <p className="text-sm sm:text-base font-extrabold text-amber-300 mt-0.5">
                  ${totalIncomeUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-slate-400">
                  {liveMarketUsd > 0 ? `≈ ${toLiveSfp(totalIncomeUsd).toFixed(2)} SFP` : `${totalIncomeUsd.toFixed(2)} SFP`}
                </p>
              </div>
            </div>

            {/* Live USD -> SFP Converter at real market rate */}
            <div className="flex items-center gap-2 pt-1">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-300">
                  $
                </span>
                <input
                  type="number"
                  min="0"
                  value={usdInput}
                  onChange={(e) => setUsdInput(e.target.value)}
                  className="w-full rounded-lg bg-[#050510] border border-violet-500/30 py-1.5 pl-6 pr-2 text-xs font-semibold text-white focus:outline-none focus:border-cyan-400"
                  placeholder="USD Amount"
                />
              </div>
              <span className="text-xs font-bold text-slate-400">≈</span>
              <div className="flex-1 rounded-lg bg-violet-500/15 border border-violet-400/30 py-1.5 px-3 text-xs font-bold text-cyan-300 text-center">
                {liveMarketUsd > 0
                  ? `${liveConvertedSfp.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} SFP`
                  : "— SFP"}
              </div>
            </div>
          </div>

          {/* Live SafePal Coin API Data Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] text-slate-400">1 SFP Live (USD)</span>
                {hasChange && (
                  <span
                    className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isPositive
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {isPositive ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                    {Math.abs(Number(change24h)).toFixed(2)}%
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base font-bold text-white mt-1">
                {loading
                  ? "Loading..."
                  : error
                  ? "—"
                  : `$${liveMarketUsd.toFixed(6)}`}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
              <span className="text-[11px] text-slate-400 block">1 SFP Live (INR)</span>
              <p className="text-sm sm:text-base font-bold text-cyan-300 mt-1">
                {loading
                  ? "Loading..."
                  : liveMarketInr !== null
                  ? `₹${liveMarketInr.toFixed(2)}`
                  : "Live USD Feed"}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
              <span className="text-[11px] text-slate-400 block">Market Cap</span>
              <p className="text-sm sm:text-base font-bold text-amber-300 mt-1">
                {loading ? "—" : formatCompactUSD(market?.market_cap)}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
              <span className="text-[11px] text-slate-400 block">24h Volume</span>
              <p className="text-sm sm:text-base font-bold text-slate-200 mt-1">
                {loading ? "—" : formatCompactUSD(market?.total_volume)}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Live 7-Day Chart OR Live SafePal Summary */}
        <div className="lg:col-span-7 rounded-2xl bg-[#070614]/80 border border-violet-500/25 p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                SafePal (SFP) — Live Coin Market Feed
              </h4>
              <p className="text-[11px] text-slate-400">
                Real-time SafePal Coin feed • Live Rate:{" "}
                <strong className="text-amber-300">
                  {liveMarketUsd > 0 ? `$${liveMarketUsd.toFixed(6)}` : "Syncing"}
                  {liveMarketInr !== null ? ` (₹${liveMarketInr.toFixed(2)})` : ""}
                </strong>
              </p>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/25">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Auto-Sync 60s
            </span>
          </div>

          {loading ? (
            <div className="h-[190px] flex items-center justify-center text-xs text-slate-400">
              Loading live SafePal market data...
            </div>
          ) : chartSeries.length > 0 ? (
            <div className="w-full min-h-[180px]">
              <ReactApexChart
                options={chartOptions}
                series={chartSeries}
                type="area"
                height={185}
              />
            </div>
          ) : (
            <div className="flex-1 rounded-xl border border-violet-500/20 bg-violet-950/15 p-4 sm:p-5 flex flex-col justify-center gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/safepal-coin.jpeg"
                  alt="SafePal Coin"
                  className="w-12 h-12 rounded-full object-cover border border-purple-400/60"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Verified Live Price Feed (/api/sfp-price)
                  </p>
                  <p className="text-lg font-extrabold text-white">
                    1 SFP = ${liveMarketUsd.toFixed(6)} USD{" "}
                    {liveMarketInr !== null && (
                      <span className="text-cyan-300 font-bold">
                        / ₹{liveMarketInr.toFixed(2)} INR
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-black/40 border border-white/10 p-3">
                  <span className="text-slate-400 block">100 USD Live Equivalent</span>
                  <span className="text-sm font-bold text-cyan-300">
                    {liveMarketUsd > 0 ? `${(100 / liveMarketUsd).toFixed(2)} SFP` : "—"}
                  </span>
                </div>
                <div className="rounded-lg bg-black/40 border border-white/10 p-3">
                  <span className="text-slate-400 block">Network &amp; Asset Status</span>
                  <span className="text-sm font-bold text-emerald-400">
                    BEP-20 Active • Real-Time Sync
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SafePalLiveMarketCard;
