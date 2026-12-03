import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import InvestmentModal from "../../components/Screen/UserPanel/InvestmentModal";
import PlanCard from "../../components/Screen/UserPanel/PlanCard";
import { getPlanInfo, getUserStakedInvestments } from "../../api/user.api";
import { getMoneySymbol } from "../../utils/additionalFunc";
import DataTable from "../../components/Screen/UserPanel/DataTable";

const STAKE_STATUS_BADGE = {
  LOCKED: {
    label: "Locked",
    cls: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  PENDING_APPROVAL: {
    label: "Matured - Pending Admin Approval",
    cls: "bg-blue-500/20 text-blue-300 border border-blue-400/40",
  },
  APPROVED: {
    label: "Admin Approved - Ready to Withdraw",
    cls: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    cls: "bg-slate-600/25 text-slate-300 border border-slate-500/30",
  },
};

const StakingPlans = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [myStakes, setMyStakes] = useState([]);
  const [viewType, setViewType] = useState("grid");

  const fetchStakingData = async () => {
    try {
      dispatch(setLoading(true));
      const [response, stakesRes] = await Promise.all([
        getPlanInfo(),
        getUserStakedInvestments(),
      ]);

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
        recommended: (plan.lockPeriod || plan.duration) === 360 || (plan.lockPeriod || plan.duration) === 365,
        features: [
          plan.monthlyRoiMin
            ? `Monthly Staking Income: ${plan.monthlyRoiMin}% / mo`
            : `${plan.dailyRoi}% Daily Yield`,
          `Approx Total Return: ~${plan.totalRoi || 0}%`,
          `Lock Period: ${plan.lockPeriod || plan.duration} Days`,
          `Withdraw principal after Admin approval`,
        ],
        isPlan: true,
      }));

      setPlans(transformed);
      if (stakesRes?.success && stakesRes?.data?.stakes) {
        setMyStakes(stakesRes.data.stakes);
      }
    } catch (error) {
      console.error("Error fetching staking plans:", error);
      setPlans([]);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchStakingData();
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
        <div className="flex items-center gap-2.5">
          <img
            src="/safepal-coin.jpeg"
            alt="SafePal Coin"
            className="w-8 h-8 rounded-full object-cover border border-purple-400/50 shadow-[0_0_10px_rgba(139,92,246,0.45)] shrink-0"
          />
          <div>
            <span className="font-bold text-white block">{row.title}</span>
            <span className="text-[10px] text-purple-300 font-mono">1$ = 1 SafePal Coin (SFP)</span>
          </div>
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
      header: "Monthly Staking Income",
      accessor: "monthlyRoiMin",
      cell: (row) => (
        <div>
          <span className="text-emerald-400 font-bold">
            {row.monthlyRoiMin}% / month
          </span>
          <span className="block text-[10px] text-slate-400">{row.dailyRoi}% daily payout</span>
        </div>
      ),
    },
    {
      header: "Total Return (Approx.)",
      accessor: "totalRoi",
      cell: (row) => (
        <span className="text-amber-300 font-bold text-sm">
          ~{row.totalRoi || 0}%
        </span>
      ),
    },
    {
      header: "Action",
      accessor: "action",
      className: "text-right",
      cell: (row) => (
        <button
          onClick={() => handleSelectPlan(row)}
          className="bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] border border-cyan-300/40 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(124,58,237,0.4)] hover:brightness-110 transition-all"
        >
          Stake Coin
        </button>
      ),
    },
  ];

  const myStakeColumns = [
    {
      header: "Staking Plan",
      accessor: "planTitle",
      cell: (row) => (
        <div>
          <span className="font-bold text-white block">{row.planTitle}</span>
          <span className="text-[11px] text-emerald-400">{row.monthlyPercent}% / month ({row.lockDays} Days)</span>
        </div>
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
            <span className="font-bold text-purple-300 block">
              {Number(row.amount || 0).toFixed(2)} SFP
            </span>
            <span className="text-[10px] text-slate-400">
              ≈ ${Number(row.amount || 0).toFixed(2)} USDT
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Lock Completion",
      accessor: "unlockDate",
      cell: (row) => (
        <div className="text-xs text-slate-300">
          <div>Unlock: {new Date(row.unlockDate).toLocaleDateString()}</div>
          <span className="text-[10px] text-amber-300 font-semibold">
            {row.isTimeCompleted ? "Time Completed" : `${row.daysRemaining} days left`}
          </span>
        </div>
      ),
    },
    {
      header: "Principal Status",
      accessor: "approvalStatus",
      cell: (row) => {
        const badge = STAKE_STATUS_BADGE[row.approvalStatus] || STAKE_STATUS_BADGE.LOCKED;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold text-nowrap ${badge.cls}`}>
            {badge.label}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 bg-gradient-to-r from-[#0B0A1D]/90 via-purple-950/35 to-[#0B0A1D]/90 border border-purple-500/30 rounded-3xl p-5 sm:p-6 backdrop-blur-xl shadow-[0_0_35px_rgba(124,58,237,0.18)]">
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative shrink-0">
            <div className="absolute -inset-1 rounded-full bg-purple-500/35 blur-md" />
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal Coin"
              className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-purple-400/70 shadow-[0_0_24px_rgba(139,92,246,0.65)]"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-block px-3 py-1 bg-purple-500/15 text-purple-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-400/30">
                SafePal Coin Staking
              </span>
              <span className="inline-block px-3 py-1 bg-amber-500/15 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-wider border border-amber-400/30">
                $1 = 1 SafePal Coin (SFP)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-none">
              SAFEPAL COIN <span className="text-amber-400">STAKING</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
              Stake your SafePal Coin (1$ = 1 SFP) for 180 Days to 5 Years and earn 5% – 13% monthly staking yield. Principal unlocks after maturity &amp; Admin approval.
            </p>
          </div>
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

      {myStakes.length > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
          <DataTable
            title="My Active Staked Positions (Admin Approval Required After Maturity)"
            data={myStakes}
            columns={myStakeColumns}
            pageSize={5}
          />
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
