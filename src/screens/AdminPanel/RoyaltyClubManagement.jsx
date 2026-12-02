import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Crown, CalendarCheck } from "lucide-react";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import {
  getAdminRoyaltyHistory,
  getAdminRoyaltyLivePreview,
  closeMonthlyRoyaltyAdmin,
} from "../../api/admin.api";

const MONTH_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const RoyaltyClubManagement = () => {
  const dispatch = useDispatch();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [livePreview, setLivePreview] = useState([]);
  const [history, setHistory] = useState([]);
  const [totalDistributed, setTotalDistributed] = useState(0);
  const [qualifiedPayouts, setQualifiedPayouts] = useState(0);
  const [activeTab, setActiveTab] = useState("preview");

  const fetchAll = async (m = selectedMonth, y = selectedYear) => {
    try {
      dispatch(setLoading(true));
      const [histRes, prevRes] = await Promise.all([
        getAdminRoyaltyHistory(),
        getAdminRoyaltyLivePreview(m, y),
      ]);

      if (histRes?.success) {
        setHistory(histRes.data?.history || []);
        setTotalDistributed(histRes.data?.totalDistributed || 0);
        setQualifiedPayouts(histRes.data?.qualifiedPayouts || 0);
      }
      if (prevRes?.success) {
        setLivePreview(prevRes.data?.preview || []);
      }
    } catch (error) {
      toast.error("Failed to fetch Royalty Club data");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchAll(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const handleCloseMonth = async () => {
    const confirm = await Swal.fire({
      title: "Run Monthly Royalty Closing?",
      html: `
        <div class="text-sm text-left space-y-1">
          <p><strong>Period:</strong> ${MONTH_NAMES[selectedMonth]} ${selectedYear}</p>
          <p><strong>Rule:</strong> Calculates 2% – 6% on each team&apos;s fresh monthly business ($5,000+ min).</p>
          <p class="text-emerald-400 mt-1">Qualified payouts will be credited directly to users&apos; Income Wallets (idempotent: already closed users are skipped).</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      confirmButtonText: "Confirm Monthly Closing",
    });

    if (!confirm.isConfirmed) return;

    try {
      dispatch(setLoading(true));
      const res = await closeMonthlyRoyaltyAdmin({
        month: selectedMonth,
        year: selectedYear,
      });
      if (res?.success) {
        const d = res.data || {};
        toast.success(
          `Closed ${selectedMonth}/${selectedYear}: ${d.qualified || 0} qualified, $${Number(
            d.totalDistributed || 0
          ).toFixed(2)} distributed!`
        );
        fetchAll(selectedMonth, selectedYear);
      } else {
        toast.error(res?.message || "Closing failed");
      }
    } catch (error) {
      toast.error("Closing failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const previewColumns = [
    {
      header: "S/N",
      accessor: "_id",
      cell: (_, idx) => <span className="text-slate-300">{idx + 1}</span>,
    },
    {
      header: "User",
      accessor: "username",
      cell: (row) => (
        <div>
          <span className="font-semibold text-white block">{row.username}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row.id}</span>
        </div>
      ),
    },
    {
      header: "Fresh Monthly Business",
      accessor: "freshMonthlyBusiness",
      cell: (row) => (
        <span className="font-bold text-blue-300 text-nowrap">
          $ {Number(row.freshMonthlyBusiness || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      header: "Tier & Rate",
      accessor: "percentage",
      cell: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            row.percentage > 0
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : "bg-slate-700/40 text-slate-400"
          }`}
        >
          {row.percentage > 0 ? `${row.percentage}% (${row.tier})` : "Below $5,000"}
        </span>
      ),
    },
    {
      header: "Projected Payout",
      accessor: "projectedIncome",
      cell: (row) => (
        <span className="font-bold text-emerald-400 text-nowrap">
          $ {Number(row.projectedIncome || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: "Closing Status",
      accessor: "alreadyClosed",
      cell: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            row.alreadyClosed
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              : "bg-blue-500/15 text-blue-300 border border-blue-500/30"
          }`}
        >
          {row.alreadyClosed ? "Closed" : "Open"}
        </span>
      ),
    },
  ];

  const historyColumns = [
    {
      header: "Period",
      accessor: "month",
      cell: (row) => (
        <span className="font-bold text-white text-nowrap">
          {MONTH_NAMES[row.month] || row.month} {row.year}
        </span>
      ),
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
    },
    {
      header: "Fresh Team Business",
      accessor: "directBusinessVolume",
      cell: (row) => (
        <span className="font-semibold text-blue-300">
          $ {Number(row.directBusinessVolume || 0).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Rate",
      accessor: "percentage",
      cell: (row) => <span className="font-bold text-amber-300">{row.percentage}%</span>,
    },
    {
      header: "Royalty Paid",
      accessor: "amount",
      cell: (row) => (
        <span className="font-bold text-emerald-400">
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
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-slate-700/40 text-slate-400"
          }`}
        >
          {row.amount > 0 ? "Paid" : "Not Qualified"}
        </span>
      ),
    },
  ];

  const cards = [
    {
      title: "Total Royalty Distributed",
      value: `$ ${Number(totalDistributed).toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/crown.png",
    },
    {
      title: "Total Qualified Payouts",
      value: `${qualifiedPayouts}`,
      icon: "https://img.icons8.com/3d-fluency/94/trophy.png",
    },
    {
      title: `Qualifying Users (${selectedMonth}/${selectedYear})`,
      value: `${livePreview.filter((u) => u.percentage > 0).length}`,
      icon: "https://img.icons8.com/3d-fluency/94/conference-call.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-amber-500/15 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/30">
            <Crown className="w-3.5 h-3.5" /> Admin Royalty Closing
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            ROYALTY CLUB <span className="text-amber-400">INCOME</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            2% – 6% Monthly Closing on Fresh Team Business ($5,000 min).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-white text-xs font-semibold rounded-xl px-3 py-2.5"
          >
            {MONTH_NAMES.slice(1).map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-white text-xs font-semibold rounded-xl px-3 py-2.5"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            onClick={handleCloseMonth}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <CalendarCheck className="w-4 h-4" />
            Run Monthly Closing
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} iconImage={c.icon} />
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab("preview")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            activeTab === "preview"
              ? "bg-amber-500 text-slate-950"
              : "bg-slate-900/60 text-slate-400 border border-white/10"
          }`}
        >
          Live Monthly Preview ({MONTH_NAMES[selectedMonth]})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            activeTab === "history"
              ? "bg-amber-500 text-slate-950"
              : "bg-slate-900/60 text-slate-400 border border-white/10"
          }`}
        >
          Closed Payout History ({history.length})
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
        {activeTab === "preview" ? (
          <DataTable
            title={`Fresh Team Business Preview — ${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
            columns={previewColumns}
            data={livePreview}
            pageSize={10}
          />
        ) : (
          <DataTable
            title="Royalty Club Payout History"
            columns={historyColumns}
            data={history}
            pageSize={10}
          />
        )}
      </div>
    </div>
  );
};

export default RoyaltyClubManagement;
