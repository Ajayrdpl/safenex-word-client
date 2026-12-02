import React, { useState, useEffect } from "react";
import { Axios } from "../../constants/mainContent";

const fallbackTiers = [
  { name: "Starter Reward", rewardAmount: 500, monthlyInstallment: 50, teamBusinessTarget: 20000 },
  { name: "Bronze Reward", rewardAmount: 1000, monthlyInstallment: 100, teamBusinessTarget: 40000 },
  { name: "Silver Reward", rewardAmount: 5000, monthlyInstallment: 500, teamBusinessTarget: 100000 },
  { name: "Gold Reward", rewardAmount: 10000, monthlyInstallment: 1000, teamBusinessTarget: 200000 },
  { name: "Platinum Reward", rewardAmount: 25000, monthlyInstallment: 2500, teamBusinessTarget: 500000 },
  { name: "Diamond Reward", rewardAmount: 50000, monthlyInstallment: 5000, teamBusinessTarget: 1000000 },
  { name: "Crown Diamond Reward", rewardAmount: 50000, monthlyInstallment: 5000, teamBusinessTarget: 10000000 },
  { name: "Emerald Reward", rewardAmount: 100000, monthlyInstallment: 10000, teamBusinessTarget: 16000000 },
  { name: "Ruby Reward", rewardAmount: 200000, monthlyInstallment: 20000, teamBusinessTarget: 36000000 },
  { name: "Sapphire Reward", rewardAmount: 500000, monthlyInstallment: 50000, teamBusinessTarget: 80000000 },
  { name: "Crown Reward", rewardAmount: 1500000, monthlyInstallment: 150000, teamBusinessTarget: 160000000 },
];

const UserAwardRewards = () => {
  const [teamBusiness, setTeamBusiness] = useState(0);
  const [directCount, setDirectCount] = useState(0);
  const [tierProgress, setTierProgress] = useState([]);
  const [awardHistory, setAwardHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [progressRes, historyRes] = await Promise.allSettled([
          Axios.get("/user/award-reward/progress"),
          Axios.get("/user/award-reward/history"),
        ]);

        if (progressRes.status === "fulfilled" && progressRes.value?.data?.success) {
          const d = progressRes.value.data.data;
          setTeamBusiness(d?.currentTeamBusiness || 0);
          setDirectCount(d?.directReferralsCount || 0);
          setTierProgress(d?.tierProgress || []);
        }

        if (historyRes.status === "fulfilled" && historyRes.value?.data?.success) {
          const h = historyRes.value.data.data;
          setAwardHistory(h?.history || []);
        }
      } catch (error) {
        console.error("Error fetching achievement rewards:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayTiers =
    tierProgress.length > 0
      ? tierProgress
      : fallbackTiers.map((tier) => ({
          tier,
          progress: Math.min((teamBusiness / tier.teamBusinessTarget) * 100, 100),
          isAchieved: teamBusiness >= tier.teamBusinessTarget,
          isEligible: false,
        }));

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-400" />
        <span className="ml-3 text-slate-300 font-medium">Loading Achievement Rewards...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      {/* Header */}
      <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-5 sm:p-7 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-trophy text-amber-400 text-xl" />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 mb-1 bg-amber-500/10 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
                Salary Income
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Achievement Rewards
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Monthly payouts for 10 months based on your N Direct + N Level team business (min $10 self &amp; direct investment).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Team Business
              </p>
              <p className="text-lg sm:text-xl font-black text-emerald-400 mt-0.5">
                ${Number(teamBusiness).toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Active Directs
              </p>
              <p className="text-lg sm:text-xl font-black text-amber-300 mt-0.5">
                {directCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestone Tiers Table */}
      <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-4 sm:p-6 backdrop-blur-xl">
        <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
          Milestone Tiers (10-Month Payout)
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-white/10 text-amber-300">
              <tr>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Tier</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Reward</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Monthly (10M)</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Team Target</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Progress</th>
                <th className="px-4 py-3.5 font-semibold text-right whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {displayTiers.map((item, idx) => {
                const tier = item.tier;
                const pct = Math.min(Number(item.progress || 0), 100);
                return (
                  <tr key={tier._id || idx} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3.5 font-semibold text-white whitespace-nowrap">
                      {tier.name || `Tier ${idx + 1}`}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-amber-300 whitespace-nowrap">
                      ${Number(tier.rewardAmount).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-emerald-300 font-medium whitespace-nowrap">
                      ${Number(tier.monthlyInstallment).toLocaleString()} × 10
                    </td>
                    <td className="px-4 py-3.5 text-blue-300 font-semibold whitespace-nowrap">
                      ${Number(tier.teamBusinessTarget).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 min-w-[140px]">
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {pct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {item.isAchieved ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Achieved
                        </span>
                      ) : item.isEligible ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Eligible
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-white/10">
                          In Progress
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout History */}
      <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-4 sm:p-6 backdrop-blur-xl">
        <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
          Salary Payout History
        </h2>
        {awardHistory.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-white/10 text-emerald-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Payout</th>
                  <th className="px-4 py-3 font-semibold">Remark</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {awardHistory.map((h) => (
                  <tr key={h._id} className="hover:bg-white/5">
                    <td className="px-4 py-3 font-mono text-white">{h.id}</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">
                      + ${Number(h.income || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{h.remark || "Monthly Installment"}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-4 text-center">
            No achievement reward installments paid yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default UserAwardRewards;
