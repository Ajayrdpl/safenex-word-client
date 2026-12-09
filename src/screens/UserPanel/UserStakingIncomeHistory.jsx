import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { getUserStakingIncomeHistory } from "../../api/user.api";
import { isToday } from "../../utils/helper";

const UserStakingIncomeHistory = () => {
  const [history, setHistory] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [filterMode, setFilterMode] = useState("all");
  const dispatch = useDispatch();

  const fetchHistory = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getUserStakingIncomeHistory();
      if (res?.success) {
        setHistory(res?.data?.history || []);
        setTotalIncome(res?.data?.totalIncome || 0);
        setTodayTotal(res?.data?.todayTotal || 0);
      } else {
        setHistory([]);
        toast.error(res?.message || "Failed to fetch staking income history");
      }
    } catch (error) {
      toast.error("Failed to fetch staking income history");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filtered =
    filterMode === "today"
      ? history.filter((item) => isToday(new Date(item.createdAt)))
      : history;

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
      header: "Staking Plan",
      accessor: "level",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 text-nowrap">
          {row?.plan?.title || row?.level || "Fixed Stake"}
        </span>
      ),
    },
    {
      header: "Staked SafePal Coin",
      accessor: "amount",
      cell: (row) => (
        <div className="flex items-center gap-2 text-nowrap">
          <img
            src="/safepal-coin.jpeg"
            alt="SafePal Coin"
            className="w-6 h-6 rounded-full object-cover border border-purple-400/50 shrink-0"
          />
          <div>
            <span className="font-semibold text-purple-300 block">
              {Number(row?.amount ?? 0).toFixed(2)} SFP
            </span>
            <span className="text-[10px] text-slate-400">
              ${Number(row?.amount ?? 0).toFixed(2)}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Plan Rate",
      accessor: "percentage",
      cell: (row) => {
        const monthlyFromPlan = Number(row?.plan?.monthlyRoiMin || 0);
        const monthly = monthlyFromPlan > 0 ? monthlyFromPlan : Number((Number(row?.percentage ?? 0) * 30).toFixed(2));
        return (
          <div className="text-nowrap">
            <span className="font-bold text-amber-300">{monthly}% / month</span>
          </div>
        );
      },
    },
    {
      header: "Staking Income",
      accessor: "income",
      cell: (row) => (
        <div className="text-nowrap">
          <span className="font-bold text-emerald-400 block">
            + {Number(row?.income ?? 0).toFixed(2)} SFP
          </span>
          <span className="text-[10px] text-slate-400">
            ≈ $ {Number(row?.income ?? 0).toFixed(2)}
          </span>
        </div>
      ),
    },
    {
      header: "Day",
      accessor: "days",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-200 border border-white/10">
          Day {row?.days || "-"}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          {row?.status || "Completed"}
        </span>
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
      title: "Total Staking Income (1$ = 1 SFP)",
      value: `${Number(totalIncome).toFixed(2)} SFP ($${Number(totalIncome).toFixed(2)})`,
      icon: "https://img.icons8.com/3d-fluency/94/receive-cash.png",
    },
    {
      title: "Today's Staking Income",
      value: `${Number(todayTotal).toFixed(2)} SFP ($${Number(todayTotal).toFixed(2)})`,
      icon: "https://img.icons8.com/3d-fluency/94/sales-performance.png",
    },
    {
      title: "Total Staking Payouts",
      value: `${filtered.length}`,
      icon: "https://img.icons8.com/3d-fluency/94/lock.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-8 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-gradient-to-r from-[#0B0A1D]/90 via-purple-950/35 to-[#0B0A1D]/90 border border-purple-500/30 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div className="flex items-start sm:items-center gap-4">
          <img
            src="/safepal-coin.jpeg"
            alt="SafePal Coin"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-purple-400/60 shadow-[0_0_20px_rgba(139,92,246,0.55)] shrink-0"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-block px-3 py-1 bg-purple-500/15 text-purple-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-400/30">
                Daily SafePal Coin Yield
              </span>
              <span className="inline-block px-3 py-1 bg-amber-500/15 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-wider border border-amber-400/30">
                1$ = 1 SafePal Coin (SFP)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              STAKING INCOME <span className="text-amber-400">HISTORY</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Daily distributed SafePal Coin staking yield based on your staked coin value &amp; lock period.
            </p>
          </div>
        </div>

        <div className="bg-slate-950/70 p-1 rounded-2xl border border-white/10 flex self-start sm:self-auto shrink-0">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
              filterMode === "all" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterMode("today")}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
              filterMode === "today" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cardData.map((item) => (
          <StatCard key={item.title} title={item.title} value={item.value} iconImage={item.icon} />
        ))}
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
        <DataTable title="Staking Income Ledger" columns={columns} data={filtered} pageSize={10} />
      </div>
    </div>
  );
};

export default UserStakingIncomeHistory;
