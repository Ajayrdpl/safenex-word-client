import { useState } from "react";
import {
  TrendingUp,
  UserPlus,
  Layers,
  Lock,
  Trophy,
  CheckCircle2,
} from "lucide-react";

const incomeOverview = [
  {
    id: 1,
    title: "Trading Income",
    nature: "Monthly ROI",
    desc: "Earn 5% to 13% monthly returns based on your USDT investment tier.",
    icon: TrendingUp,
  },
  {
    id: 2,
    title: "Direct Referral",
    nature: "One-time (8%)",
    desc: "Instant 8% referral bonus on every direct user's investment.",
    icon: UserPlus,
  },
  {
    id: 3,
    title: "Level Income",
    nature: "10-Level Depth",
    desc: "Build your network and earn across 10 levels (10% down to 1%).",
    icon: Layers,
  },
  {
    id: 4,
    title: "Fixed Staking Yield",
    nature: "360D – 5 Years Lock",
    desc: "Stake once starting at 360 Days (8%/mo) up to 5 Years (13%/mo), credited daily (Monthly ÷ 30) plus 5-level 15% Staking Level Income.",
    icon: Lock,
  },
  {
    id: 5,
    title: "Achievement Rewards",
    nature: "Salary Income",
    desc: "Milestone-based monthly payouts over 10 months as your team grows.",
    icon: Trophy,
  },
];

const tradingSlabs = [
  { amount: "$10 – $1,000", monthly: "5% – 7%" },
  { amount: "$1,100 – $5,000", monthly: "7% – 9%" },
  { amount: "$5,100 – $10,000", monthly: "9% – 11%" },
  { amount: "$10,100 & Above", monthly: "10% – 13%" },
];

const levelIncome = [
  { level: "Level 1", percent: "10%" },
  { level: "Level 2", percent: "8%" },
  { level: "Level 3", percent: "7%" },
  { level: "Level 4", percent: "6%" },
  { level: "Level 5", percent: "5%" },
  { level: "Level 6", percent: "4%" },
  { level: "Level 7", percent: "3%" },
  { level: "Level 8", percent: "2%" },
  { level: "Level 9", percent: "1%" },
  { level: "Level 10", percent: "1%" },
];

const stakingPlans = [
  { period: "360 Days", monthly: "8% / month", total: "~96%" },
  { period: "540 Days", monthly: "9% / month", total: "~162%" },
  { period: "720 Days", monthly: "10% / month", total: "~240%" },
  { period: "3 Years", monthly: "11% / month", total: "~396%" },
  { period: "4 Years", monthly: "12% / month", total: "~576%" },
  { period: "5 Years", monthly: "13% / month", total: "~780%" },
];

const achievementRewards = [
  { reward: "$500", payout: "$50 × 10", target: "$20,000" },
  { reward: "$1,000", payout: "$100 × 10", target: "$40,000" },
  { reward: "$5,000", payout: "$500 × 10", target: "$100,000" },
  { reward: "$10,000", payout: "$1,000 × 10", target: "$200,000" },
  { reward: "$25,000", payout: "$2,500 × 10", target: "$500,000" },
  { reward: "$50,000", payout: "$5,000 × 10", target: "$1,000,000" },
  { reward: "$50,000", payout: "$5,000 × 10", target: "$10,000,000" },
  { reward: "$100,000", payout: "$10,000 × 10", target: "$16,000,000" },
  { reward: "$200,000", payout: "$20,000 × 10", target: "$36,000,000" },
  { reward: "$500,000", payout: "$50,000 × 10", target: "$80,000,000" },
  { reward: "$1,500,000", payout: "$150,000 × 10", target: "$160,000,000" },
];

const royaltySlabs = [
  { business: "$5,000 – $20,000", percent: "2%" },
  { business: "$20,001 – $50,000", percent: "3%" },
  { business: "$50,001 – $100,000", percent: "4%" },
  { business: "$100,001 – $250,000", percent: "5%" },
  { business: "$250,001+", percent: "6% (Max)" },
];

const tabs = [
  { id: "trading", label: "Trading Income" },
  { id: "referral", label: "Direct & Level Income" },
  { id: "staking", label: "Fixed Staking" },
  { id: "rewards", label: "Achievement Rewards" },
  { id: "royalty", label: "Royalty Club" },
];

const SafenexIncomePlan = () => {
  const [activeTab, setActiveTab] = useState("trading");

  return (
    <section className="relative bg-black text-white py-16 sm:py-24 lg:py-28 overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-32 right-0 w-[500px] h-[500px] bg-amber-500/10 blur-[150px] rounded-full" />
      <div className="pointer-events-none absolute -bottom-32 left-0 w-[500px] h-[500px] bg-purple-600/15 blur-[150px] rounded-full" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading */}
        <div className="text-center mb-12 sm:mb-16">
          <span className="inline-block rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-purple-300 uppercase mb-4">
            Multiple Income Opportunities
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">
            Safenex World{" "}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-blue-400 bg-clip-text text-transparent">
              Investment &amp; Income Plan
            </span>
          </h2>
          <p className="mt-4 text-white/65 max-w-2xl mx-auto text-sm sm:text-base">
            Unlock 5 distinct earning streams designed for steady trading
            returns, staking yields, and long-term network rewards.
          </p>
        </div>

        {/* 5 Income Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-16">
          {incomeOverview.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 hover:border-amber-400/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold rounded-full bg-white/10 px-2.5 py-1 text-blue-300">
                    {item.nature}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Plan Tabs */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${activeTab === tab.id
                ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.4)]"
                : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 sm:p-8 lg:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
          {activeTab === "trading" && (
            <div>
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-3xl font-bold text-amber-300">
                  Monthly Trading Income
                </h3>
                <p className="text-xs sm:text-sm text-white/65 mt-2">
                  Trade Smart, Earn More — Monthly ROI scaled by your USDT
                  investment tier.
                </p>
              </div>
              <div className="max-w-3xl mx-auto overflow-hidden rounded-2xl border border-white/10">
                <div className="grid grid-cols-2 bg-white/10 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-amber-300">
                  <div>Investment (USD)</div>
                  <div className="text-right">Monthly Income</div>
                </div>
                {tradingSlabs.map((slab, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 items-center border-t border-white/10 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-base hover:bg-white/5 transition-colors"
                  >
                    <div className="font-medium text-white">{slab.amount}</div>
                    <div className="text-right">
                      <span className="inline-block rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 sm:px-4 py-1 text-xs sm:text-sm font-semibold text-emerald-300">
                        {slab.monthly}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "referral" && (
            <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 items-start">
              {/* Direct Referral */}
              <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/10 via-white/5 to-transparent p-5 sm:p-8">
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-300 mb-4">
                  Direct Referral Income
                </span>
                <div className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent mb-4">
                  8% Instant
                </div>
                <p className="text-white/75 leading-relaxed mb-6">
                  Whenever someone registers using your Direct Referral URL and
                  invests, you receive{" "}
                  <span className="text-amber-300 font-semibold">8%</span> of
                  their investment as Direct Referral Income.
                </p>
                <div className="space-y-3 text-sm text-white/70">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Earn 8% on every direct referral</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Unlock 10-level deep team commissions</span>
                  </div>
                </div>
              </div>

              {/* 10-Level Income */}
              <div>
                <h3 className="text-xl font-bold text-purple-300 mb-2">
                  10-Level Trading Income Breakdown
                </h3>
                <p className="text-xs text-amber-300/90 mb-4">
                  Unlock Level N with 1 direct active user per level (earned daily on team Trading Income).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {levelIncome.map((lvl) => (
                    <div
                      key={lvl.level}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <span className="text-sm font-medium text-white/80">
                        {lvl.level}
                      </span>
                      <span className="text-sm font-bold text-emerald-300">
                        {lvl.percent}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "staking" && (
            <div>
              <div className="text-center mb-6 sm:mb-8">
                <div className="inline-flex items-center gap-3 rounded-full border border-purple-400/35 bg-purple-500/15 px-4 py-1.5 mb-4">
                  <img
                    src="/safepal-coin.jpeg"
                    alt="SafePal Coin"
                    className="w-7 h-7 rounded-full object-cover border border-purple-400/60"
                  />
                  <span className="text-xs font-semibold text-purple-200">
                    Stake in SafePal Coin • <strong className="text-amber-300">$1 = 1 SFP</strong>
                  </span>
                </div>
                <h3 className="text-xl sm:text-3xl font-bold text-blue-300">
                  SafePal Coin Fixed Staking Yield &amp; 5-Level Bonus (15%)
                </h3>
                <p className="text-xs sm:text-sm text-white/65 mt-2">
                  Stake SafePal Coin (1$ = 1 SFP) starting from 360 Days (8%/mo) &amp; 540 Days (9%/mo), credited daily (Monthly ÷ 30). Sponsors earn 5-level commission on Staking ROI: L1 (5%), L2 (4%), L3 (3%), L4 (2%), L5 (1%).
                </p>
              </div>
              <div className="max-w-4xl mx-auto overflow-x-auto rounded-2xl border border-white/10">
                <div className="min-w-[340px]">
                  <div className="grid grid-cols-3 bg-white/10 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-blue-300">
                    <div>Lock Period</div>
                    <div className="text-center">Monthly Staking Income</div>
                    <div className="text-right">Total Return</div>
                  </div>
                  {stakingPlans.map((plan, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-3 items-center border-t border-white/10 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-base hover:bg-white/5 transition-colors"
                    >
                      <div className="font-medium text-white">{plan.period}</div>
                      <div className="text-center text-emerald-300 font-semibold">
                        {plan.monthly}
                      </div>
                      <div className="text-right text-amber-300 font-bold">
                        {plan.total}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="max-w-4xl mx-auto mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { lvl: "Level 1", pct: "5%" },
                  { lvl: "Level 2", pct: "4%" },
                  { lvl: "Level 3", pct: "3%" },
                  { lvl: "Level 4", pct: "2%" },
                  { lvl: "Level 5", pct: "1%" },
                ].map((item) => (
                  <div
                    key={item.lvl}
                    className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2.5 text-center"
                  >
                    <span className="block text-[11px] text-slate-300">{item.lvl}</span>
                    <span className="text-sm font-extrabold text-amber-300">{item.pct} of ROI</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "rewards" && (
            <div>
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-3xl font-bold text-amber-300">
                  Achievement Rewards (Salary Income)
                </h3>
                <p className="text-xs sm:text-sm text-white/65 mt-2">
                  Achieve team business milestones and receive monthly payouts
                  for 10 consecutive months.
                </p>
              </div>
              <div className="max-w-4xl mx-auto overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-white/10 text-amber-300">
                    <tr>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-semibold whitespace-nowrap">Reward</th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-semibold text-center whitespace-nowrap">
                        Monthly (10M)
                      </th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-semibold text-right whitespace-nowrap">
                        Team Target
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {achievementRewards.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-t border-white/10 hover:bg-white/5 transition-colors"
                      >
                        <td className="px-3 sm:px-6 py-3 font-bold text-white whitespace-nowrap">
                          {row.reward}
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-center text-emerald-300 font-medium whitespace-nowrap">
                          {row.payout}
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-right text-blue-300 font-semibold whitespace-nowrap">
                          {row.target}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "royalty" && (
            <div>
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-3xl font-bold text-amber-300">
                  Royalty Club Income
                </h3>
                <p className="text-xs sm:text-sm text-white/65 mt-2">
                  Monthly Closing on Fresh Team Business — only new monthly team business counts each month.
                </p>
              </div>
              <div className="max-w-3xl mx-auto overflow-hidden rounded-2xl border border-white/10">
                <div className="grid grid-cols-2 bg-white/10 px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-amber-300">
                  <div>Team Monthly Business</div>
                  <div className="text-right">Income %</div>
                </div>
                {royaltySlabs.map((slab, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 items-center border-t border-white/10 px-4 sm:px-6 py-3.5 text-xs sm:text-base hover:bg-white/5 transition-colors"
                  >
                    <div className="font-bold text-white">{slab.business}</div>
                    <div className="text-right font-extrabold text-emerald-300">
                      {slab.percent}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SafenexIncomePlan;
