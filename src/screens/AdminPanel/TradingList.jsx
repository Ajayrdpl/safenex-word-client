import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAllTradingList, getIncomeTotalForAdmin } from "../../api/admin.api";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { isToday } from "../../utils/helper";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import { AuthenticatedAdminRouters } from "../../constants/routes";

const TradingList = () => {
  const [allTradingList, setAllTradingList] = useState([]);
  const [totalIncome, setTotalIncome] = useState({});
  const dispatch = useDispatch();
  const location = useLocation();
  const [filterMode, setFilterMode] = useState(
    location?.state === "today" ? "today" : "all"
  );

  const fetchAllTradingList = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getAllTradingList();
      if (response?.success) {
        setAllTradingList(response?.data?.history || []);
      } else {
        setAllTradingList([]);
        toast.error(response?.message || "Something went wrong");
      }
    } catch (err) {
      console.log(err);
      toast.error("Failed to fetch trading income list");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const fetchCardData = async () => {
    try {
      const response = await getIncomeTotalForAdmin();
      if (response?.success) {
        setTotalIncome(response || {});
      } else {
        setTotalIncome({});
      }
    } catch (err) {
      toast.error("Failed to fetch income summary");
    }
  };

  useEffect(() => {
    fetchAllTradingList();
    fetchCardData();
  }, []);

  const filteredIncomeHistory =
    filterMode === "today"
      ? allTradingList.filter((item) => isToday(new Date(item.createdAt)))
      : allTradingList;

  const todayTradingSum = allTradingList
    .filter((item) => isToday(new Date(item.createdAt)))
    .reduce((sum, item) => sum + Number(item?.income ?? 0), 0);

  const columns = [
    {
      header: "S/N",
      accessor: "_id",
      cell: (row, rowIndex) => (
        <span className="font-medium text-slate-300">{rowIndex + 1}</span>
      ),
    },
    {
      header: "User",
      accessor: "user.username",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-white">
            {row?.user?.username || "N/A"}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {row?.user?.id || row?.id || ""}
          </span>
        </div>
      ),
      searchValue: (row) => row?.user?.username,
    },
    {
      header: "Slab / Plan",
      accessor: "level",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 text-nowrap">
          {row?.level || row?.package?.title || "Trading Slab"}
        </span>
      ),
      searchValue: (row) => row?.level || row?.package?.title,
    },
    {
      header: "Investment",
      accessor: "amount",
      cell: (row) => (
        <span className="font-semibold text-white text-nowrap">
          $ {Number(row?.amount ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: "ROI (%)",
      accessor: "percentage",
      cell: (row) => {
        const daily = Number(row?.percentage ?? 0);
        const monthly = (daily * 30).toFixed(2);
        return (
          <div className="text-nowrap">
            <span className="font-bold text-emerald-400">{daily.toFixed(2)}%</span>
            <span className="block text-[10px] text-slate-400">{monthly}% / mo</span>
          </div>
        );
      },
    },
    {
      header: "Trading Income",
      accessor: "income",
      cell: (row) => (
        <span className="font-bold text-emerald-400 text-nowrap">
          $ {Number(row?.income ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: "Cycle",
      accessor: "days",
      cell: (row) => (
        <span className="text-xs font-medium text-slate-200 text-nowrap">
          {row?.days ? `Day ${row.days}` : row?.rewardPaid || "-"}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            row?.status === "Completed"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
          }`}
        >
          {row?.status || "Completed"}
        </span>
      ),
      searchValue: (row) => row?.status,
    },
    {
      header: "Created At",
      accessor: "createdAt",
      cell: (row) => (
        <span className="text-xs text-slate-300 text-nowrap">
          {new Date(row?.createdAt).toLocaleString()}
        </span>
      ),
      searchValue: (row) => new Date(row?.createdAt)?.toLocaleDateString(),
    },
  ];

  const cardData = [
    {
      title: "Total Trading Income",
      value: `$ ${Number(totalIncome?.totalTrading ?? 0).toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/candle-sticks.png",
      path: AuthenticatedAdminRouters.TRADING_LIST,
    },
    {
      title: "Today's Trading Income",
      value: `$ ${todayTradingSum.toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/sales-performance.png",
    },

  ];

  return (
    <div className="space-y-6 pt-2 pb-8 px-1 sm:px-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-block px-3 py-1 mb-2 bg-amber-500/10 text-amber-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
            Admin Distribution Ledger
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            TRADING INCOME <span className="text-amber-400">HISTORY</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitor daily slab-based Trading Income payouts across all users.
          </p>
        </div>

        <div className="bg-slate-950/70 p-1 rounded-2xl border border-white/10 flex self-start sm:self-auto shrink-0">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              filterMode === "all"
                ? "bg-amber-500 text-slate-950 shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterMode("today")}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              filterMode === "today"
                ? "bg-amber-500 text-slate-950 shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Today
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cardData.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            iconImage={item.icon}
            path={item.path}
          />
        ))}
      </div>

      {/* DataTable */}
      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
        <DataTable
          title="Trading Profit Income List"
          columns={columns}
          data={filteredIncomeHistory}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default TradingList;
