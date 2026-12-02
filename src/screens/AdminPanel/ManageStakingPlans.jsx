import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import PlanCard from "../../components/Screen/UserPanel/PlanCard";
import {
  getPlanInfoAdmin,
  updatePlanAdmin,
  createPlanAdmin,
  deletePlanAdmin,
} from "../../api/admin.api";
import { getMoneySymbol } from "../../utils/additionalFunc";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import DataTable from "../../components/Screen/UserPanel/DataTable";

const STAKING_PRESETS = {
  180: { title: "Fixed Stake - 180 Days", min: 5, max: 5, totalRoi: 30 },
  360: { title: "Fixed Stake - 360 Days", min: 6, max: 6, totalRoi: 72 },
  540: { title: "Fixed Stake - 540 Days", min: 7, max: 7, totalRoi: 98 },
  720: { title: "Fixed Stake - 720 Days", min: 8, max: 8, totalRoi: 136 },
  365: { title: "Fixed Stake - 1 Year", min: 9, max: 9, totalRoi: 180 },
  730: { title: "Fixed Stake - 2 Years", min: 10, max: 10, totalRoi: 240 },
  1095: { title: "Fixed Stake - 3 Years", min: 11, max: 11, totalRoi: 316 },
  1460: { title: "Fixed Stake - 4 Years", min: 12, max: 12, totalRoi: 416 },
  1825: { title: "Fixed Stake - 5 Years", min: 13, max: 13, totalRoi: 520 },
};

const ManageStakingPlans = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [viewType, setViewType] = useState("grid");

  const [formData, setFormData] = useState({
    title: STAKING_PRESETS[360].title,
    lockPeriod: 360,
    minAmount: 10,
    maxAmount: "",
    monthlyRoiMin: 6,
    monthlyRoiMax: 6,
    dailyRoi: (6 / 30).toFixed(2),
    status: true,
  });

  const fetchStakingPlans = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getPlanInfoAdmin();
      const rawPlans = (response?.data || []).filter((p) => p.planType === "STAKING");

      const transformed = rawPlans.map((plan) => ({
        _id: plan._id,
        id: plan.id,
        planType: "STAKING",
        title: plan.title,
        min: plan.minAmount,
        max: plan.maxAmount,
        duration: plan.duration,
        lockPeriod: plan.lockPeriod || plan.duration,
        monthlyRoiMin: plan.monthlyRoiMin || 0,
        monthlyRoiMax: plan.monthlyRoiMax || 0,
        dailyRoi: plan.dailyRoi,
        totalRoi: plan.totalRoi,
        status: plan.status,
        features: [
          `${plan.monthlyRoiMin}% – ${plan.monthlyRoiMax}% / month`,
          `${plan.dailyRoi}% Daily Yield`,
          `Lock Period: ${plan.lockPeriod || plan.duration} Days`,
          `Amount: Multiples of ${getMoneySymbol()}10`,
        ],
      }));

      setPlans(transformed);
    } catch (error) {
      console.error("Error fetching staking plans:", error);
      toast.error("Failed to fetch staking plans");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchStakingPlans();
  }, []);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setIsCreateMode(false);
    setIsModalOpen(true);
    setFormData({
      title: plan.title,
      lockPeriod: plan.lockPeriod || plan.duration || 360,
      minAmount: plan.min,
      maxAmount: plan.max || "",
      monthlyRoiMin: plan.monthlyRoiMin || "",
      monthlyRoiMax: plan.monthlyRoiMax || "",
      dailyRoi: plan.dailyRoi,
      status: plan.status,
    });
  };

  const handleCreateNew = () => {
    setSelectedPlan(null);
    setIsCreateMode(true);
    setIsModalOpen(true);
    setFormData({
      title: STAKING_PRESETS[360].title,
      lockPeriod: 360,
      minAmount: 10,
      maxAmount: "",
      monthlyRoiMin: 6,
      monthlyRoiMax: 6,
      dailyRoi: (6 / 30).toFixed(2),
      status: true,
    });
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: type === "checkbox" ? checked : value };

      if (name === "lockPeriod") {
        const preset = STAKING_PRESETS[Number(value)];
        if (preset) {
          next.monthlyRoiMin = preset.min;
          next.monthlyRoiMax = preset.max;
          next.dailyRoi = (preset.min / 30).toFixed(2);
          if (isCreateMode) next.title = preset.title;
        }
      }

      if (name === "monthlyRoiMin" && value !== "") {
        const daily = (parseFloat(value) / 30).toFixed(2);
        if (!Number.isNaN(parseFloat(daily))) next.dailyRoi = daily;
      }

      return next;
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || formData.minAmount === "" || formData.monthlyRoiMin === "") {
      toast.error("Please fill all required fields");
      return;
    }

    const lockDays = parseInt(formData.lockPeriod, 10);
    const minMo = Number(parseFloat(formData.monthlyRoiMin).toFixed(2));
    const maxMo =
      formData.monthlyRoiMax !== ""
        ? Number(parseFloat(formData.monthlyRoiMax).toFixed(2))
        : minMo;
    const daily =
      formData.dailyRoi !== ""
        ? Number(parseFloat(formData.dailyRoi).toFixed(2))
        : Number((minMo / 30).toFixed(2));

    const preset = STAKING_PRESETS[lockDays];
    const payload = {
      planType: "STAKING",
      title: formData.title.trim(),
      duration: lockDays,
      lockPeriod: lockDays,
      minAmount: 10,
      maxAmount: 0,
      monthlyRoiMin: minMo,
      monthlyRoiMax: maxMo,
      dailyRoi: daily,
      totalRoi: preset ? preset.totalRoi : Number((daily * lockDays).toFixed(2)),
      status: Boolean(formData.status),
    };

    try {
      dispatch(setLoading(true));
      const res = isCreateMode
        ? await createPlanAdmin(payload)
        : await updatePlanAdmin(selectedPlan._id, payload);

      if (res?.success) {
        toast.success(res.message);
        setIsModalOpen(false);
        fetchStakingPlans();
      } else {
        toast.error(res?.message || "Something went wrong");
      }
    } catch (error) {
      toast.error("Operation failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleDeletePlan = async (id) => {
    const result = await Swal.fire({
      title: "Delete Staking Plan?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, delete",
    });

    if (result.isConfirmed) {
      try {
        dispatch(setLoading(true));
        const res = await deletePlanAdmin(id);
        if (res?.success) {
          toast.success(res.message);
          fetchStakingPlans();
        } else {
          toast.error(res?.message || "Deletion failed");
        }
      } catch (error) {
        toast.error("Deletion failed");
      } finally {
        dispatch(setLoading(false));
      }
    }
  };

  const columns = [
    {
      header: "S/N",
      accessor: "_id",
      cell: (_, rowIndex) => <span className="text-slate-300">{rowIndex + 1}</span>,
    },
    {
      header: "Staking Plan",
      accessor: "title",
      cell: (row) => <span className="font-semibold text-white">{row.title}</span>,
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
        <span className="font-bold text-emerald-400">
          {row.monthlyRoiMin}% – {row.monthlyRoiMax}% / mo
        </span>
      ),
    },
    {
      header: "Stake Amount",
      accessor: "min",
      cell: () => (
        <span className="text-slate-300 text-xs font-medium">Multiples of $10</span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            row.status
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              : "bg-red-500/20 text-red-400 border border-red-500/30"
          }`}
        >
          {row.status ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: "actions",
      cell: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleSelectPlan(row)}
            className="p-2 rounded bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
          >
            <i className="fa-solid fa-pen-to-square" />
          </button>
          <button
            onClick={() => handleDeletePlan(row._id)}
            className="p-2 rounded bg-red-600 hover:bg-red-500 text-white cursor-pointer"
          >
            <i className="fa-solid fa-trash" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 pt-2 sm:pt-4 pb-8 px-1 sm:px-2">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-block px-3 py-1 mb-2 bg-amber-500/10 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
            Admin Staking Manager
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Manage Staking Plans
          </h1>
          <p className="text-slate-400 mt-1 text-xs sm:text-sm">
            Configure Fixed Staking Yield plans (180D: 5% up to 5 Years: 13% monthly).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="bg-slate-950/70 p-1 rounded-xl border border-white/10 flex">
            <button
              onClick={() => setViewType("grid")}
              className={`px-3 sm:px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                viewType === "grid" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <i className="fa-solid fa-grip text-xs" />
              <span className="text-xs sm:text-sm">Cards</span>
            </button>
            <button
              onClick={() => setViewType("table")}
              className={`px-3 sm:px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                viewType === "table" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              <i className="fa-solid fa-table-list text-xs" />
              <span className="text-xs sm:text-sm">Table</span>
            </button>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex-1 sm:flex-none justify-center bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-plus" />
            New Staking Plan
          </button>
        </div>
      </div>

      {viewType === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {plans.map((plan) => (
            <div key={plan._id} className="relative group">
              <PlanCard plan={plan} onSelect={() => handleSelectPlan(plan)} isAdmin={true} />
              <div className="absolute top-4 right-4 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={() => handleSelectPlan(plan)}
                  className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg shadow-lg cursor-pointer"
                >
                  <i className="fa-solid fa-pen text-xs" />
                </button>
                <button
                  onClick={() => handleDeletePlan(plan._id)}
                  className="bg-red-600 hover:bg-red-500 text-white p-2 rounded-lg shadow-lg cursor-pointer"
                >
                  <i className="fa-solid fa-trash text-xs" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 p-2 sm:p-4 overflow-hidden">
          <DataTable data={plans} columns={columns} />
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900/95 border border-white/15 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {isCreateMode ? "Create Staking Plan" : "Edit Staking Plan"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-slate-400">Lock Period</label>
                <select
                  name="lockPeriod"
                  value={formData.lockPeriod}
                  onChange={handleFormChange}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700"
                >
                  <option value="180">180 Days (5% / month)</option>
                  <option value="360">360 Days (6% / month)</option>
                  <option value="540">540 Days (7% / month)</option>
                  <option value="720">720 Days (8% / month)</option>
                  <option value="365">1 Year / 365 Days (9% / month)</option>
                  <option value="730">2 Years / 730 Days (10% / month)</option>
                  <option value="1095">3 Years / 1095 Days (11% / month)</option>
                  <option value="1460">4 Years / 1460 Days (12% / month)</option>
                  <option value="1825">5 Years / 1825 Days (13% / month)</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-slate-400">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400">Monthly Min (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyRoiMin"
                    value={formData.monthlyRoiMin}
                    onChange={handleFormChange}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700"
                    min="0"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400">Monthly Max (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyRoiMax"
                    value={formData.monthlyRoiMax}
                    onChange={handleFormChange}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400">Daily Yield (%)</label>
                <input
                  type="number"
                  step="0.01"
                  name="dailyRoi"
                  value={formData.dailyRoi}
                  onChange={handleFormChange}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700"
                  min="0"
                />
              </div>

              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-200">
                Users enter the stake amount manually in multiples of <strong>$10</strong> (e.g. $10, $20, $50, $100...).
              </div>

              <label className="flex items-center text-white gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="status"
                  checked={formData.status}
                  onChange={handleFormChange}
                />
                Active
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl cursor-pointer"
                >
                  {isCreateMode ? "Create Staking Plan" : "Update Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStakingPlans;
