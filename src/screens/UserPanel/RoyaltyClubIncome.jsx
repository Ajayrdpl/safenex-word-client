import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Crown, TrendingUp, Users, Calendar, CheckCircle2, Sparkles } from "lucide-react";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { getUserRoyaltyClubStatus } from "../../api/user.api";

const ROYALTY_SLABS = [
  { tier: "tier1", range: "$5,000 – $20,000", percent: 2 },
  { tier: "tier2", range: "$20,001 – $50,000", percent: 3 },
  { tier: "tier3", range: "$50,001 – $100,000", percent: 4 },
  { tier: "tier4", range: "$100,001 – $250,000", percent: 5 },
  { tier: "tier5", range: "$250,001+", percent: 6, isMax: true },
];

const MONTH_NAMES = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const RoyaltyClubIncome = () => {
  const dispatch = useDispatch();
  const [statusData, setStatusData] = useState(null);

  const fetchRoyaltyStatus = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getUserRoyaltyClubStatus();
      if (res?.success) {
        setStatusData(res.data);
      } else {
        toast.error(res?.message || "Failed to load Royalty Club status");
      }
    } catch (error) {
      toast.error("Failed to load Royalty Club status");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchRoyaltyStatus();
  }, []);

  const freshBiz = Number(statusData?.freshMonthlyBusiness || 0);
  const currentPct = Number(statusData?.currentPercentage || 0);
  const projected = Number(statusData?.projectedIncome || 0);
  const totalEarned = Number(statusData?.totalRoyaltyEarned || 0);
  const nextTier = statusData?.nextTier;

  const progressPercent = nextTier
    ? Math.min(100, Math.round((freshBiz / nextTier.minBusiness) * 100))
    : 100;

  const cards = [
    {
      title: "Fresh Team Business (This Month)",
      value: `$ ${freshBiz.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: "https://img.icons8.com/3d-fluency/94/conference-call.png",
    },
    {
      title: "Active Royalty Slab",
      value: currentPct > 0 ? `${currentPct}%` : "0% (Need $5,000)",
      icon: "https://img.icons8.com/3d-fluency/94/crown.png",
    },
    {
      title: "Projected Monthly Payout",
      value: `$ ${projected.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: "https://img.icons8.com/3d-fluency/94/money-bag.png",
    },
    {
      title: "Total Royalty Earned",
      value: `$ ${totalEarned.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: "https://img.icons8.com/3d-fluency/94/stack-of-coins.png",
    },
  ];

  const historyColumns = [
    {
      header: "Closing Month",
      accessor: "month",
      cell: (row) => (
        <span className="font-bold text-white text-nowrap">
          {MONTH_NAMES[row.month] || row.month} {row.year}
        </span>
      ),
    },
    {
      header: "Fresh Team Business",
      accessor: "directBusinessVolume",
      cell: (row) => (
        <span className="font-semibold text-blue-300 text-nowrap">
          $ {Number(row.directBusinessVolume || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      header: "Royalty Slab",
      accessor: "percentage",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          {row.percentage || 0}%
        </span>
      ),
    },
    {
      header: "Royalty Income",
      accessor: "amount",
      cell: (row) => (
        <span className={`font-bold text-nowrap ${row.amount > 0 ? "text-emerald-400" : "text-slate-400"}`}>
          $ {Number(row.amount || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            row.amount > 0
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              : "bg-slate-700/40 text-slate-400 border border-slate-600/30"
          }`}
        >
          {row.amount > 0 ? "Credited" : "No Fresh Qualification"}
        </span>
      ),
    },
    {
      header: "Remark",
      accessor: "remark",
      cell: (row) => <span className="text-xs text-slate-400">{row.remark || "—"}</span>,
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-gradient-to-r from-slate-900/90 via-purple-950/30 to-slate-900/90 border border-amber-500/25 rounded-3xl p-5 sm:p-7 backdrop-blur-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-amber-500/15 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/30">
            <Crown className="w-3.5 h-3.5" /> Monthly Fresh Business Bonus
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
            ROYALTY CLUB <span className="text-amber-400">INCOME</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl">
            Earn <strong className="text-emerald-400">2% to 6% Monthly</strong> on your team&apos;s fresh business volume every month at Monthly Closing.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 bg-slate-950/70 border border-white/10 rounded-2xl px-4 py-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Cycle: <strong className="text-white">{MONTH_NAMES[statusData?.currentMonth || new Date().getMonth() + 1]} {statusData?.currentYear || new Date().getFullYear()}</strong>
            </span>
          </div>
          <div className="text-xs text-amber-300 font-semibold">
            {statusData?.daysLeftInMonth ?? 0} days until Monthly Closing
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Users className="w-3 h-3 text-blue-400" />
            Downline Team Size: <strong className="text-white">{statusData?.teamCount || 0}</strong>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} iconImage={c.icon} />
        ))}
      </div>

      {/* Progress & Rules Card */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Official 5-Tier Royalty Table */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Team Monthly Business Slabs
            </h2>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
              Fresh Business Only
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <div className="min-w-[360px]">
              <div className="grid grid-cols-3 bg-white/10 px-3 sm:px-4 py-3 text-xs sm:text-sm font-bold text-amber-300">
                <div>Team Monthly Business</div>
                <div className="text-center">Income %</div>
                <div className="text-right">Status</div>
              </div>
              {ROYALTY_SLABS.map((slab) => {
                const isActive = statusData?.currentTier === slab.tier;
                return (
                  <div
                    key={slab.tier}
                    className={`grid grid-cols-3 items-center px-3 sm:px-4 py-3.5 border-t border-white/10 text-xs sm:text-sm transition-colors ${
                      isActive
                        ? "bg-emerald-500/15 border-l-4 border-l-emerald-400"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div className="font-bold text-white">{slab.range}</div>
                    <div className="text-center">
                      <span className="font-extrabold text-emerald-400 text-sm sm:text-base">
                        {slab.percent}% {slab.isMax ? "(Max)" : ""}
                      </span>
                    </div>
                    <div className="text-right">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Progress & Monthly Closing Rules */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Next Tier Progress
            </h3>
            {nextTier ? (
              <>
                <div className="flex justify-between text-xs text-slate-300 mb-2">
                  <span>Current: <strong>${freshBiz.toLocaleString()}</strong></span>
                  <span>Target ({nextTier.percentage}%): <strong className="text-amber-300">${nextTier.minBusiness.toLocaleString()}</strong></span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2.5">
                  Need <strong className="text-amber-300">${nextTier.required.toLocaleString()}</strong> more fresh team business this month to reach <strong className="text-emerald-400">{nextTier.percentage}%</strong> Royalty Club.
                </p>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
                Maximum Tier (6% Royalty Club) achieved for this month!
              </div>
            )}
          </div>

          <div className="bg-slate-900/60 border border-amber-500/20 rounded-3xl p-5 sm:p-6 backdrop-blur-xl space-y-2.5">
            <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
              Royalty Club Rules
            </h3>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Monthly Closing:</strong> Royalty Club Income is calculated and credited to your Income Wallet at month-end closing.</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Fresh Business Counted Each Month:</strong> Only new team deposits made in that calendar month count toward that month&apos;s slab ($5,000 minimum). If no qualifying new business occurs in a month, no royalty is paid for that month.</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-400 pt-1 border-t border-white/10">
              <span>All-Time Cumulative Team Business: <strong className="text-white">${Number(statusData?.cumulativeTeamBusiness || 0).toLocaleString()}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
        <DataTable
          title="Royalty Club Monthly Closing History"
          columns={historyColumns}
          data={statusData?.history || []}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default RoyaltyClubIncome;
