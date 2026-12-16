import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { Layers } from "lucide-react";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { getAdminStakingLevelIncomeHistory } from "../../api/admin.api";
import { isToday } from "../../utils/helper";
import { useSfpRate } from "../../hooks/useSfpRate";

const AdminStakingLevelIncomeHistory = () => {
  const { usdWithSfp } = useSfpRate();
  const [history, setHistory] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [filterMode, setFilterMode] = useState("all");
  const dispatch = useDispatch();

  const fetchHistory = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getAdminStakingLevelIncomeHistory();
      if (res?.success) {
        setHistory(res?.data?.history || []);
        setTotalIncome(Number(res?.data?.totalIncome || 0));
        setTodayTotal(Number(res?.data?.todayTotal || 0));
      } else {
        setHistory([]);
        toast.error(res?.message || "Failed to fetch staking level income history");
      }
    } catch (error) {
      toast.error("Failed to fetch staking level income history");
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
      header: "Sponsor (Receiver)",
      accessor: "user.username",
      cell: (row) => (
        <div>
          <span className="font-semibold text-white block capitalize">
            {row?.user?.username || "N/A"}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">{row?.user?.id || ""}</span>
        </div>
      ),
      searchValue: (row) => `${row?.user?.username || ""} ${row?.user?.id || ""}`,
    },
    {
      header: "From Staker",
      accessor: "fromUser.username",
      cell: (row) => (
        <div>
          <span className="font-semibold text-cyan-300 block capitalize">
            {row?.fromUser?.username || "N/A"}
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
      header: "Daily Staking ROI",
      accessor: "amount",
      cell: (row) => (
        <span className="font-semibold text-slate-200 text-nowrap">
          {usdWithSfp(row?.amount, 4)}
        </span>
      ),
    },
    {
      header: "Level %",
      accessor: "percentage",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          {Number(row?.percentage ?? 0)}%
        </span>
      ),
    },
    {
      header: "Level Commission",
      accessor: "income",
      cell: (row) => (
        <span className="font-bold text-emerald-400 text-nowrap">
          {usdWithSfp(row?.income, 4)}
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
      title: "Total Staking Level Income",
      value: usdWithSfp(totalIncome, 4),
      icon: "https://img.icons8.com/3d-fluency/94/layers.png",
    },
    {
      title: "Today's Staking Level Income",
      value: usdWithSfp(todayTotal, 4),
      icon: "https://img.icons8.com/3d-fluency/94/sales-performance.png",
    },
    {
      title: "Total Distributions",
      value: `${filtered.length}`,
      icon: "https://img.icons8.com/3d-fluency/94/receipt.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-8 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-violet-500/15 text-cyan-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-violet-400/30">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Admin Staking Level Ledger (L1:5% – L5:1%)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            STAKING LEVEL INCOME <span className="text-amber-400">HISTORY</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            5-Level sponsor commission (Total 15%) distributed daily on team Daily Staking ROI.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {["all", "today"].map((mode) => (
            <button
              key={mode}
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {cardData.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} iconImage={c.icon} />
        ))}
      </div>

      <DataTable
        title={`Staking Level Income Records (${filtered.length})`}
        columns={columns}
        data={filtered}
        pageSize={10}
      />
    </div>
  );
};

export default AdminStakingLevelIncomeHistory;
