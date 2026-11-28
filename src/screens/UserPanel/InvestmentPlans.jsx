import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import InvestmentModal from "../../components/Screen/UserPanel/InvestmentModal";
import PlanCard from "../../components/Screen/UserPanel/PlanCard";
import { getPlanInfo } from "../../api/user.api";
import { getMoneySymbol } from "../../utils/additionalFunc";
import DataTable from "../../components/Screen/UserPanel/DataTable";

const InvestmentPlans = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [viewType, setViewType] = useState("grid");
  const [activeTab, setActiveTab] = useState("ALL");

  const fetchPlanInfo = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getPlanInfo();
      const rawPlans = response?.data || [];

      const transformedPlans = rawPlans
        .filter((plan) => plan.status !== false)
        .map((plan) => {
          const type = plan.planType || "TRADING";
          const hasMonthly = Number(plan.monthlyRoiMin) > 0;
          return {
            _id: plan._id,
            id: plan.id,
            title: plan.title,
            min: plan.minAmount,
            max: plan.maxAmount || Infinity,
            dailyRoi: plan.dailyRoi,
            monthlyRoiMin: plan.monthlyRoiMin || 0,
            monthlyRoiMax: plan.monthlyRoiMax || 0,
            totalRoi: plan.totalRoi ?? 0,
            duration: plan.duration,
            lockPeriod: plan.lockPeriod || 0,
            planType: type,
            recommended: type === "TRADING" || type === "ECONOMIC",
            features: [
              hasMonthly
                ? `${plan.monthlyRoiMin}%${plan.monthlyRoiMax ? ` – ${plan.monthlyRoiMax}%` : ""} Monthly ROI`
                : `${plan.dailyRoi}% Daily ROI`,
              `${plan.dailyRoi}% Daily ROI`,
              type === "STAKING"
                ? `Lock Period: ${plan.lockPeriod || plan.duration} Days`
                : `${plan.duration} Days Cycle`,
              `Investment: ${getMoneySymbol()}${plan.minAmount} – ${
                plan.maxAmount ? `${getMoneySymbol()}${plan.maxAmount}` : "Above"
              }`,
            ],
            isPlan: true,
          };
        });

      setPlans(transformedPlans);
    } catch (error) {
      console.error("Error fetching plan info:", error);
      setPlans([]);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchPlanInfo();
  }, []);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPlan(null);
  };

  const columns = [
    {
      header: "Plan Name",
      accessor: "title",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-white leading-tight">{row.title}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row.id || "ID-PLAN"}</span>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: "planType",
      cell: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
            row.planType === "STAKING"
              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
              : row.planType === "TRADING"
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
              : "bg-blue-500/15 text-blue-300 border-blue-500/30"
          }`}
        >
          {row.planType}
        </span>
      ),
    },
    {
      header: "ROI",
      accessor: "dailyRoi",
      cell: (row) => (
        <div>
          <span className="text-emerald-400 font-black">
            {row.monthlyRoiMin > 0
              ? `${row.monthlyRoiMin}%${row.monthlyRoiMax ? `–${row.monthlyRoiMax}%` : ""}/mo`
              : `${row.dailyRoi}%/day`}
          </span>
          <span className="text-[10px] text-slate-400 block">{row.dailyRoi}% daily</span>
        </div>
      ),
    },
    {
      header: "Duration",
      accessor: "duration",
      cell: (row) => (
        <span className="text-slate-200 font-bold">
          {row.duration} <span className="text-[10px] text-slate-400">DAYS</span>
        </span>
      ),
    },
    {
      header: "Investment",
      accessor: "min",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="text-white font-bold">{getMoneySymbol()}{row.min}</span>
          <span className="text-[10px] text-slate-400">
            to {row.max === Infinity ? "Unlimited" : `${getMoneySymbol()}${row.max}`}
          </span>
        </div>
      ),
    },
    {
      header: "Action",
      accessor: "action",
      className: "text-right",
      cell: (row) => (
        <button
          onClick={() => handleSelectPlan(row)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
        >
          Invest
        </button>
      ),
    },
  ];

  const planTypeDetails = {
    TRADING: {
      title: "Trading Income Plans",
      description: "Monthly ROI scaled by your USDT investment tier.",
      color: "text-emerald-400",
      border: "border-emerald-500/30",
      icon: "fa-chart-line",
    },
    STAKING: {
      title: "Fixed Staking Yield Plans",
      description: "Lock your funds for fixed periods and earn steady monthly yield.",
      color: "text-amber-400",
      border: "border-amber-500/30",
      icon: "fa-lock",
    },
    BASIC: {
      title: "Growth Plans",
      description: "Entry-level plans for consistent compounding.",
      color: "text-blue-400",
      border: "border-blue-500/30",
      icon: "fa-rocket",
    },
    ECONOMIC: {
      title: "Economic Plans",
      description: "Optimized performance with higher yields.",
      color: "text-emerald-400",
      border: "border-emerald-500/30",
      icon: "fa-chart-pie",
    },
    DIAMOND: {
      title: "Diamond Plans",
      description: "Premium yield acceleration for high-value assets.",
      color: "text-purple-400",
      border: "border-purple-500/30",
      icon: "fa-gem",
    },
  };

  const filteredPlans = activeTab === "ALL" ? plans : plans.filter((p) => p.planType === activeTab);

  const groupedPlans = filteredPlans.reduce((acc, plan) => {
    const type = plan.planType || "TRADING";
    if (!acc[type]) acc[type] = [];
    acc[type].push(plan);
    return acc;
  }, {});

  const orderedTypes = [
    ...["TRADING", "STAKING"].filter((t) => groupedPlans[t]?.length),
    ...Object.keys(groupedPlans).filter((t) => !["TRADING", "STAKING"].includes(t)),
  ];

  const tabs = [
    { id: "ALL", label: "All Plans", icon: "fa-layer-group" },
    { id: "TRADING", label: "Trading Income", icon: "fa-chart-line" },
    { id: "STAKING", label: "Fixed Staking", icon: "fa-lock" },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
              Safenex World
            </span>
            <span className="text-xs text-slate-400">{plans.length} Active Plans</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-none">
            INVESTMENT <span className="bg-gradient-to-r from-amber-300 to-blue-400 bg-clip-text text-transparent">PLANS</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Choose a Trading Income or Fixed Staking plan to start earning.
          </p>
        </div>

        {/* View Switch */}
        <div className="bg-slate-950/70 p-1 rounded-2xl border border-white/10 flex self-start sm:self-auto shrink-0">
          <button
            onClick={() => setViewType("grid")}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
              viewType === "grid"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-shapes text-xs" />
            <span className="text-[10px] font-black uppercase tracking-widest">Cards</span>
          </button>
          <button
            onClick={() => setViewType("table")}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
              viewType === "table"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-list-ul text-xs" />
            <span className="text-[10px] font-black uppercase tracking-widest">Table</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 border whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-amber-500/20 to-blue-500/20 border-amber-400/50 text-amber-300 font-black shadow-lg"
                : "bg-slate-900/50 border-white/10 text-slate-400 hover:text-white hover:border-white/20 font-semibold"
            }`}
          >
            <i className={`fa-solid ${tab.icon} text-xs`} />
            <span className="text-xs uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>

      {viewType === "grid" ? (
        <div className="space-y-10">
          {orderedTypes.length > 0 ? (
            orderedTypes.map((type) => {
              const typePlans = groupedPlans[type] || [];
              if (typePlans.length === 0) return null;
              const info = planTypeDetails[type] || {};

              return (
                <div key={type} className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center bg-slate-900 border ${
                        info.border || "border-slate-800"
                      } ${info.color || "text-slate-300"}`}
                    >
                      <i className={`fa-solid ${info.icon || "fa-folder"} text-base sm:text-lg`} />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
                        {info.title || type}
                      </h2>
                      {info.description && (
                        <p className="text-xs text-slate-400">{info.description}</p>
                      )}
                    </div>
                    <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-800 to-transparent ml-4" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                    {typePlans.map((plan) => (
                      <PlanCard key={plan._id} plan={plan} onSelect={handleSelectPlan} />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800 backdrop-blur-sm">
              <div className="w-16 h-16 bg-slate-800/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-box-open text-3xl text-slate-500" />
              </div>
              <p className="text-slate-300 text-lg font-bold">No Active Plans Found</p>
              <p className="text-slate-500 mt-1 text-sm">
                Plans created by admin will appear here automatically.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
          <DataTable
            title={activeTab === "ALL" ? "All Investment Plans" : `${activeTab} Plans`}
            data={filteredPlans}
            columns={columns}
            pageSize={15}
          />
        </div>
      )}

      {isModalOpen && (
        <InvestmentModal plan={selectedPlan} onClose={handleCloseModal} isPlan={true} />
      )}
    </div>
  );
};

export default InvestmentPlans;
