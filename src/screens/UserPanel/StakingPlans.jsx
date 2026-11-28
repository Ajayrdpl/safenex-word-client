import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import InvestmentModal from "../../components/Screen/UserPanel/InvestmentModal";
import PlanCard from "../../components/Screen/UserPanel/PlanCard";
import { getPlanInfo } from "../../api/user.api";
import { getMoneySymbol } from "../../utils/additionalFunc";
import DataTable from "../../components/Screen/UserPanel/DataTable";

const StakingPlans = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [viewType, setViewType] = useState("grid");

  const fetchStakingPlans = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getPlanInfo();
      const rawPlans = (response?.data || []).filter(
        (plan) => plan.status !== false && plan.planType === "STAKING"
      );

      const transformed = rawPlans.map((plan) => ({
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
        lockPeriod: plan.lockPeriod || plan.duration,
        planType: "STAKING",
        recommended: (plan.lockPeriod || plan.duration) === 360,
        features: [
          plan.monthlyRoiMin
            ? `${plan.monthlyRoiMin}% – ${plan.monthlyRoiMax}% / month`
            : `${plan.dailyRoi}% Daily Yield`,
          `${plan.dailyRoi}% Daily Yield`,
          `Lock Period: ${plan.lockPeriod || plan.duration} Days`,
          `Amount: Multiples of ${getMoneySymbol()}10`,
        ],
        isPlan: true,
      }));

      setPlans(transformed);
    } catch (error) {
      console.error("Error fetching staking plans:", error);
      setPlans([]);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchStakingPlans();
  }, []);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const columns = [
    {
      header: "Staking Plan",
      accessor: "title",
      cell: (row) => (
        <div>
          <span className="font-bold text-white block">{row.title}</span>
          <span className="text-[10px] text-slate-400 font-mono">{row.id}</span>
        </div>
      ),
    },
    {
      header: "Lock Period",
      accessor: "lockPeriod",
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          {row.lockPeriod} Days
        </span>
      ),
    },
    {
      header: "Monthly Yield",
      accessor: "monthlyRoiMin",
      cell: (row) => (
        <div>
          <span className="text-emerald-400 font-bold">
            {row.monthlyRoiMin}% – {row.monthlyRoiMax}% / mo
          </span>
          <span className="block text-[10px] text-slate-400">{row.dailyRoi}% daily</span>
        </div>
      ),
    },
    {
      header: "Stake Amount",
      accessor: "min",
      cell: () => <span className="text-amber-300 font-semibold text-xs">Multiples of {getMoneySymbol()}10</span>,
    },
    {
      header: "Action",
      accessor: "action",
      className: "text-right",
      cell: (row) => (
        <button
          onClick={() => handleSelectPlan(row)}
          className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          Stake Now
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-block px-3 py-1 mb-2 bg-amber-500/10 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
            Fixed Staking Yield
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-none">
            STAKING <span className="text-amber-400">PLANS</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Stake USDT for 6 Months to 2 Years and earn daily staking income (5% – 14% monthly).
          </p>
        </div>

        <div className="bg-slate-950/70 p-1 rounded-2xl border border-white/10 flex self-start sm:self-auto shrink-0">
          <button
            onClick={() => setViewType("grid")}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer ${
              viewType === "grid" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-shapes text-xs" />
            <span className="text-[10px] font-black uppercase tracking-widest">Cards</span>
          </button>
          <button
            onClick={() => setViewType("table")}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer ${
              viewType === "table" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-list-ul text-xs" />
            <span className="text-[10px] font-black uppercase tracking-widest">Table</span>
          </button>
        </div>
      </div>

      {viewType === "grid" ? (
        plans.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {plans.map((plan) => (
              <PlanCard key={plan._id} plan={plan} onSelect={handleSelectPlan} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
            <p className="text-slate-300 text-lg font-bold">No Active Staking Plans</p>
            <p className="text-slate-500 mt-1 text-sm">Staking plans created by admin will appear here.</p>
          </div>
        )
      ) : (
        <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
          <DataTable title="Fixed Staking Plans" data={plans} columns={columns} pageSize={10} />
        </div>
      )}

      {isModalOpen && (
        <InvestmentModal
          plan={selectedPlan}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedPlan(null);
          }}
          isPlan={true}
        />
      )}
    </div>
  );
};

export default StakingPlans;
