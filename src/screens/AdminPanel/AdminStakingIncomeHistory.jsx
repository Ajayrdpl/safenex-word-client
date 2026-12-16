import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { getAdminStakingIncomeHistory } from "../../api/admin.api";
import { isToday } from "../../utils/helper";
import { useSfpRate } from "../../hooks/useSfpRate";

const AdminStakingIncomeHistory = () => {
  const { usdWithSfp } = useSfpRate();
  const [history, setHistory] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [filterMode, setFilterMode] = useState("all");
  const dispatch = useDispatch();

  const fetchHistory = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getAdminStakingIncomeHistory();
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
      header: "User",
      accessor: "user.username",
      cell: (row) => (
        <div>
          <span className="font-semibold text-white block">{row?.user?.username || "N/A"}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row?.user?.id || ""}</span>
        </div>
      ),
      searchValue: (row) => row?.user?.username || "",
    },
    {
      header: "Staking Plan",
      accessor: "level",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 text-nowrap">
          {row?.plan?.title || row?.level || "SafePal Staking"}
        </span>
      ),
      searchValue: (row) => row?.plan?.title || row?.level || "",
    },
    {
      header: "Staked Amount",
      accessor: "amount",
      cell: (row) => (
        <span className="font-semibold text-white text-nowrap">
          {usdWithSfp(row?.amount)}
        </span>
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
        <span className="font-bold text-emerald-400 text-nowrap">
          {usdWithSfp(row?.income)}
        </span>
      ),
    },
    {
      header: "Day",
      accessor: "days",
      cell: (row) => (
        <span className="text-xs font-medium text-slate-200">Day {row?.days || "-"}</span>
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
          {new Date(row?.createdAt).toLocaleString()}
        </span>
      ),
    },
  ];

  const cardData = [
    {
      title: "Total Staking Income",
      value: usdWithSfp(totalIncome),
      icon: "https://img.icons8.com/3d-fluency/94/receive-cash.png",
    },
    {
      title: "Today's Staking Income",
      value: usdWithSfp(todayTotal),
      icon: "https://img.icons8.com/3d-fluency/94/sales-performance.png",
    },
    {
      title: "Total Distributions",
      value: `${filtered.length}`,
      icon: "https://img.icons8.com/3d-fluency/94/lock.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-8 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-block px-3 py-1 mb-2 bg-amber-500/10 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
            Admin Staking Ledger
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            STAKING INCOME <span className="text-amber-400">HISTORY</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Daily staking yield payouts distributed across all staked users.
          </p>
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
        <DataTable title="All Staking Income Payouts" columns={columns} data={filtered} pageSize={10} />
      </div>
    </div>
  );
};

export default AdminStakingIncomeHistory;
