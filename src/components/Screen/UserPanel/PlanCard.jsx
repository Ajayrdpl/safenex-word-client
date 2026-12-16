/* eslint-disable react/prop-types */

import { getMoneySymbol } from "../../../utils/additionalFunc";

const PlanCard = ({ plan, onSelect, isAdmin = false }) => {
  const isRecommended = plan.recommended;
  const inActive = plan.status === false;
  const type = plan.planType || "TRADING";

  const typeConfig = {
    TRADING: {
      label: "Trading Income",
      gradient: "from-emerald-500/20 via-amber-500/10 to-transparent",
      border: "border-emerald-500/30 hover:border-emerald-400/60",
      glow: "shadow-emerald-500/10",
      button: "bg-gradient-to-r from-emerald-500 to-teal-600",
      accent: "text-emerald-400",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    STAKING: {
      label: "SafePal Coin Staking",
      gradient: "from-violet-600/25 via-purple-600/15 to-amber-500/10",
      border: "border-purple-400/40 hover:border-amber-400/70",
      glow: "shadow-[0_0_25px_rgba(124,58,237,0.18)]",
      button: "bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] border border-cyan-300/40 text-white",
      accent: "text-purple-300",
      badge: "bg-purple-500/20 text-purple-200 border-purple-400/40",
    },
    BASIC: {
      label: "Growth Plan",
      gradient: "from-blue-600/20 to-indigo-600/10",
      border: "border-blue-500/30 hover:border-blue-400/60",
      glow: "shadow-blue-500/10",
      button: "bg-gradient-to-r from-blue-600 to-indigo-600",
      accent: "text-blue-400",
      badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    },
    ECONOMIC: {
      label: "Economic Plan",
      gradient: "from-emerald-600/20 to-teal-600/10",
      border: "border-emerald-500/30 hover:border-emerald-400/60",
      glow: "shadow-emerald-500/10",
      button: "bg-gradient-to-r from-emerald-600 to-teal-600",
      accent: "text-emerald-400",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    DIAMOND: {
      label: "Diamond Plan",
      gradient: "from-purple-600/20 to-pink-600/10",
      border: "border-purple-500/30 hover:border-purple-400/60",
      glow: "shadow-purple-500/10",
      button: "bg-gradient-to-r from-purple-600 to-pink-600",
      accent: "text-purple-400",
      badge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    },
  }[type] || {
    label: type,
    gradient: "from-slate-600/20 to-slate-800/10",
    border: "border-slate-700/50",
    glow: "shadow-slate-500/5",
    button: "bg-slate-700",
    accent: "text-slate-400",
    badge: "bg-slate-800 text-slate-300 border-slate-700",
  };

  const hasMonthlyRange = Number(plan.monthlyRoiMin) > 0;
  const monthlyLabel = hasMonthlyRange
    ? `${plan.monthlyRoiMin}%${Number(plan.monthlyRoiMax) > Number(plan.monthlyRoiMin) ? ` – ${plan.monthlyRoiMax}%` : ""}`
    : null;

  return (
    <div
      className={`
        group relative flex flex-col p-5 sm:p-6 rounded-3xl sm:rounded-[2rem] transition-all duration-500 hover:-translate-y-1.5
        bg-slate-900/60 backdrop-blur-xl border ${typeConfig.border} ${typeConfig.glow}
        hover:shadow-2xl hover:bg-slate-900/80
        ${inActive ? "opacity-60 grayscale" : ""}
      `}
    >
      {/* Decorative Background Elements */}
      <div className={`absolute inset-0 bg-gradient-to-br ${typeConfig.gradient} rounded-3xl sm:rounded-[2rem] -z-10 opacity-40 group-hover:opacity-100 transition-opacity duration-500`} />

      {/* Badges */}
      <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${typeConfig.badge}`}>
          {typeConfig.label}
        </div>
        {isRecommended && (
          <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-lg shadow-orange-500/20">
            Popular
          </div>
        )}
      </div>

      {/* Pricing & Info */}
      <div className="text-center mb-5">
        {type === "STAKING" && (
          <div className="flex justify-center mb-3">
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal Coin"
              className="w-14 h-14 rounded-full object-cover border-2 border-purple-400/60 shadow-[0_0_22px_rgba(139,92,246,0.55)]"
            />
          </div>
        )}
        <h3 className="text-lg sm:text-xl font-black text-white tracking-tight mb-2 line-clamp-2">
          {plan.title}
        </h3>
        {type === "STAKING" ? (
          <div className="flex flex-col items-center">
            <span className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-300 via-white to-purple-300 bg-clip-text text-transparent tracking-tight">
              {getMoneySymbol()}{plan.min}{plan.max && plan.max !== Infinity ? ` – ${getMoneySymbol()}${plan.max}` : " & Above"}
            </span>
            <span className="text-purple-200/80 font-semibold text-xs mt-1">
              Stake in multiples of 10
            </span>
          </div>
        ) : (
          <div className="flex items-baseline justify-center gap-1.5 flex-wrap">
            <span className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
              {getMoneySymbol()}{plan.min}
            </span>
            <span className="text-slate-400 font-bold text-xs">
              {plan.max && plan.max !== Infinity ? `– ${getMoneySymbol()}${plan.max}` : "& Above"}
            </span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-5">
        <div className="bg-slate-800/50 p-3 rounded-2xl border border-white/5 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            {monthlyLabel ? "Monthly ROI" : "Daily ROI"}
          </p>
          <p className={`text-base sm:text-lg font-black ${typeConfig.accent}`}>
            {monthlyLabel || `${plan.dailyRoi}%`}
          </p>
        </div>
        <div className="bg-slate-800/50 p-3 rounded-2xl border border-white/5 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            {type === "STAKING" ? "Lock Period" : "Duration"}
          </p>
          <p className="text-base sm:text-lg font-black text-white">
            {type === "STAKING" ? `${plan.lockPeriod || plan.duration}D` : `${plan.duration}D`}
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="space-y-2.5 mb-6 flex-grow">
        {(plan.features || []).slice(0, 4).map((feature, index) => (
          <div key={index} className="flex items-center gap-2.5 group/item">
            <div className="w-4 h-4 shrink-0 rounded-full flex items-center justify-center bg-slate-800 border border-white/10">
              <i className={`fa-solid fa-check ${typeConfig.accent} text-[8px]`} />
            </div>
            <span className="text-xs font-medium text-slate-300 truncate">{feature}</span>
          </div>
        ))}
      </div>

      {/* Footer / Action */}
      <button
        onClick={() => onSelect(plan)}
        disabled={inActive}
        className={`
          w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-[0.18em] transition-all duration-300 cursor-pointer
          ${inActive
            ? "bg-slate-800 text-slate-600 cursor-not-allowed"
            : `${typeConfig.button} text-white shadow-xl hover:shadow-2xl hover:brightness-110 active:scale-[0.98]`
          }
        `}
      >
        {isAdmin ? "Edit Plan" : type === "STAKING" ? "Stake SafePal Coin" : "Invest Now"}
      </button>

      {/* Total Returns Indicator */}
      <div className="mt-3.5 text-center">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Expected Total Return:{" "}
          <span className="text-slate-300">{plan.totalRoi ?? 0}%</span>
        </p>
      </div>
    </div>
  );
};

export default PlanCard;
