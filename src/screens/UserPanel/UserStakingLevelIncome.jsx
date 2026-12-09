import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { Layers, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { getUserStakingLevelIncomeHistory } from "../../api/user.api";
import { isToday } from "../../utils/helper";

const STAKING_LEVEL_STRUCTURE = [
  { level: 1, percentage: 5 },
  { level: 2, percentage: 4 },
  { level: 3, percentage: 3 },
  { level: 4, percentage: 2 },
  { level: 5, percentage: 1 },
];

const UserStakingLevelIncome = () => {
  const dispatch = useDispatch();
  const [history, setHistory] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(0);
  const [activeDirects, setActiveDirects] = useState(0);
  const [levelBreakdown, setLevelBreakdown] = useState([]);
  const [filterMode, setFilterMode] = useState("all");

  const fetchData = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getUserStakingLevelIncomeHistory();
      if (res?.success) {
        setHistory(res?.data?.history || []);
        setTotalIncome(Number(res?.data?.totalIncome || 0));
        setTodayTotal(Number(res?.data?.todayTotal || 0));
        setUnlockedLevel(Number(res?.data?.unlockedLevel || 0));
        setActiveDirects(Number(res?.data?.activeDirects || 0));
        setLevelBreakdown(res?.data?.levelBreakdown || []);
      } else {
        setHistory([]);
        const msg = res?.error?.message || res?.message || "";
        if (msg && !String(msg).toLowerCase().includes("not found")) {
          toast.error(msg);
        }
      }
    } catch (error) {
      setHistory([]);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered =
    filterMode === "today"
      ? history.filter((item) => isToday(new Date(item.createdAt)))
      : history;

  const mergedBreakdown = STAKING_LEVEL_STRUCTURE.map((tier) => {
    const serverRow = levelBreakdown.find((b) => Number(b.level) === tier.level);
    return {
      ...tier,
      unlocked: serverRow ? serverRow.unlocked : unlockedLevel >= tier.level,
      totalIncome: serverRow ? Number(serverRow.totalIncome || 0) : 0,
      payoutCount: serverRow ? Number(serverRow.payoutCount || 0) : 0,
    };
  });

  const columns = [
    {
      header: "S/N",
      accessor: "_id",
      cell: (_, idx) => <span className="text-slate-300">{idx + 1}</span>,
    },
    {
      header: "Transaction ID",
      accessor: "id",
      cell: (row) => <span className="font-mono text-xs text-white">{row?.id || "N/A"}</span>,
    },
    {
      header: "From Staker",
      accessor: "fromUser.username",
      cell: (row) => (
        <div>
          <span className="font-semibold text-white block capitalize">
            {row?.fromUser?.username || "Team Member"}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {row?.fromUser?.id || ""}
          </span>
        </div>
      ),
      searchValue: (row) => `${row?.fromUser?.username || ""} ${row?.fromUser?.id || ""}`,
    },
    {
      header: "Level",
      accessor: "level",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-400/35">
          Level {row?.level}
        </span>
      ),
    },
    {
      header: "Staker Daily ROI",
      accessor: "amount",
      cell: (row) => (
        <span className="font-semibold text-cyan-300 text-nowrap">
          ${Number(row?.amount || 0).toFixed(4)}
        </span>
      ),
    },
    {
      header: "Share %",
      accessor: "percentage",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          {Number(row?.percentage || 0)}%
        </span>
      ),
    },
    {
      header: "Earned Income",
      accessor: "income",
      cell: (row) => (
        <div className="flex items-center gap-2 text-nowrap">
          <img
            src="/safepal-coin.jpeg"
            alt="SafePal Coin"
            className="w-5 h-5 rounded-full object-cover border border-purple-400/50 shrink-0"
          />
          <div>
            <span className="font-bold text-emerald-400 block">
              + {Number(row?.income || 0).toFixed(4)} SFP
            </span>
            <span className="text-[10px] text-slate-400">
              ≈ ${Number(row?.income || 0).toFixed(4)}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Date",
      accessor: "createdAt",
      cell: (row) => (
        <span className="text-xs text-slate-300 text-nowrap">
          {new Date(row?.createdAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const cardData = [
    {
      title: "Total Staking Level Income",
      value: `${totalIncome.toFixed(4)} SFP ($${totalIncome.toFixed(2)})`,
      icon: "https://img.icons8.com/3d-fluency/94/layers.png",
    },
    {
      title: "Today's Staking Level Income",
      value: `${todayTotal.toFixed(4)} SFP ($${todayTotal.toFixed(2)})`,
      icon: "https://img.icons8.com/3d-fluency/94/sales-performance.png",
    },
    {
      title: "Unlocked Staking Levels",
      value: `Level ${unlockedLevel} / 5 (${activeDirects} Directs)`,
      icon: "https://img.icons8.com/3d-fluency/94/unlock.png",
    },
    {
      title: "Total Payout Entries",
      value: `${history.length}`,
      icon: "https://img.icons8.com/3d-fluency/94/receipt.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-gradient-to-r from-[#0D0A22]/90 via-violet-950/35 to-[#060913]/90 border border-violet-500/30 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-violet-500/15 text-cyan-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-violet-400/30">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            15% Daily Staking ROI Distribution
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            STAKING LEVEL <span className="text-amber-400">INCOME</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Earn <strong className="text-emerald-400">5% → 4% → 3% → 2% → 1% (Total 15%)</strong> daily commission on your 5-level team&apos;s Daily Staking ROI. Unlock each level with 1 active direct referral.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {["all", "today"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                filterMode === mode
                  ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
                  : "bg-slate-800/70 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {mode === "all" ? "All History" : "Today"}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {cardData.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} iconImage={c.icon} />
        ))}
      </div>

      {/* 5-Level Staking Commission Tiers */}
      <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-4 sm:p-6 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            5-Level Staking Commission Matrix (Total 15% of Daily ROI)
          </h2>
          <span className="text-xs text-cyan-300 font-semibold">
            Your Active Directs: {activeDirects}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {mergedBreakdown.map((tier) => (
            <div
              key={tier.level}
              className={`rounded-2xl border p-4 transition-all ${
                tier.unlocked
                  ? "bg-emerald-500/10 border-emerald-400/35"
                  : "bg-slate-950/60 border-white/10 opacity-85"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Level {tier.level}
                </span>
                {tier.unlocked ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    <CheckCircle2 className="w-3 h-3" /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-white/10">
                    <Lock className="w-3 h-3" /> Need {tier.level} Direct{tier.level > 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <div className="text-2xl font-extrabold text-amber-300">
                {tier.percentage}%
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Earned: <strong className="text-emerald-400">${tier.totalIncome.toFixed(4)}</strong> ({tier.payoutCount} tx)
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* History Table */}
      <DataTable
        title={`Staking Level Income History (${filtered.length} Records)`}
        columns={columns}
        data={filtered}
        pageSize={10}
      />
    </div>
  );
};

export default UserStakingLevelIncome;
