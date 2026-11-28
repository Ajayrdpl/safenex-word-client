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

const ManagePlans = () => {
    const dispatch = useDispatch();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [plans, setPlans] = useState([]);
    const [isCreateMode, setIsCreateMode] = useState(false);
    const [viewType, setViewType] = useState("grid"); // 'grid' or 'table'

    const [formData, setFormData] = useState({
        planType: "TRADING",
        title: "",
        duration: 30,
        minAmount: "",
        maxAmount: "",
        monthlyRoiMin: "",
        monthlyRoiMax: "",
        dailyRoi: "",
        isStaked: false,
        lockPeriod: 180,
        status: true,
    });

    const fetchPlans = async () => {
        try {
            dispatch(setLoading(true));
            const response = await getPlanInfoAdmin();
            const rawPlans = response?.data || [];

            const transformedPlans = rawPlans.map((plan) => ({
                _id: plan._id,
                id: plan.id,
                planType: plan.planType,
                title: plan.title,
                min: plan.minAmount,
                max: plan.maxAmount,
                duration: plan.duration,
                monthlyRoiMin: plan.monthlyRoiMin || 0,
                monthlyRoiMax: plan.monthlyRoiMax || 0,
                dailyRoi: plan.dailyRoi,
                totalRoi: plan.totalRoi,
                isStaked: plan.isStaked || false,
                lockPeriod: plan.lockPeriod || 0,
                status: plan.status,
                recommended: plan.planType === "TRADING" || plan.planType === "ECONOMIC",
                features: [
                    plan.monthlyRoiMin
                        ? `${plan.monthlyRoiMin}%${plan.monthlyRoiMax ? ` – ${plan.monthlyRoiMax}%` : ""} Monthly ROI`
                        : `${plan.dailyRoi}% Daily ROI`,
                    `${plan.dailyRoi}% Daily ROI`,
                    `${plan.duration} Days Duration`,
                    `Total Return: ${plan.totalRoi}%`,
                    `Investment: ${getMoneySymbol()}${plan.minAmount} - ${plan.maxAmount ? `${getMoneySymbol()}${plan.maxAmount}` : "Above"}`,
                    `Type: ${plan.planType}`,
                    plan.isStaked ? `🔒 Locked for ${plan.lockPeriod} days` : `✅ Flexible`,
                ],
            }));

            setPlans(transformedPlans);
        } catch (error) {
            console.error("Error fetching plans:", error);
            toast.error("Failed to fetch plans");
        } finally {
            dispatch(setLoading(false));
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleSelectPlan = (plan) => {
        setSelectedPlan(plan);
        setIsModalOpen(true);
        setIsCreateMode(false);
        setFormData({
            planType: plan.planType,
            title: plan.title,
            duration: plan.duration,
            minAmount: plan.min,
            maxAmount: plan.max || "",
            monthlyRoiMin: plan.monthlyRoiMin || "",
            monthlyRoiMax: plan.monthlyRoiMax || "",
            dailyRoi: plan.dailyRoi,
            isStaked: plan.isStaked || false,
            lockPeriod: plan.lockPeriod || 180,
            status: plan.status,
        });
    };

    const handleCreateNew = () => {
        setSelectedPlan(null);
        setIsModalOpen(true);
        setIsCreateMode(true);
        setFormData({
            planType: "TRADING",
            title: "",
            duration: 30,
            minAmount: "",
            maxAmount: "",
            monthlyRoiMin: "",
            monthlyRoiMax: "",
            dailyRoi: "",
            isStaked: false,
            lockPeriod: 180,
            status: true,
        });
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedPlan(null);
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => {
            const next = {
                ...prev,
                [name]: type === "checkbox" ? checked : value,
            };

            if (name === "planType") {
                if (value === "STAKING") {
                    next.isStaked = true;
                    next.lockPeriod = prev.lockPeriod || 180;
                    next.duration = prev.lockPeriod || 180;
                } else if (value === "TRADING") {
                    next.isStaked = false;
                    next.duration = 30;
                }
            }

            if (name === "lockPeriod" && next.isStaked) {
                next.duration = Number(value);
            }

            if (name === "monthlyRoiMin" && value !== "") {
                const daily = (parseFloat(value) / 30).toFixed(2);
                if (!Number.isNaN(parseFloat(daily))) {
                    next.dailyRoi = daily;
                }
            }

            return next;
        });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || formData.minAmount === "" || (formData.dailyRoi === "" && formData.monthlyRoiMin === "")) {
            toast.error("Please fill all required fields");
            return;
        }

        const resolvedMonthlyMin = formData.monthlyRoiMin !== "" ? Number(parseFloat(formData.monthlyRoiMin).toFixed(2)) : 0;
        const resolvedMonthlyMax = formData.monthlyRoiMax !== "" ? Number(parseFloat(formData.monthlyRoiMax).toFixed(2)) : resolvedMonthlyMin;
        const resolvedDaily =
            formData.dailyRoi !== ""
                ? Number(parseFloat(formData.dailyRoi).toFixed(2))
                : Number((resolvedMonthlyMin / 30).toFixed(2));

        const isStakingPlan = formData.planType === "STAKING";
        const payload = {
            planType: formData.planType,
            title: formData.title,
            minAmount: parseFloat(formData.minAmount),
            maxAmount: formData.maxAmount ? parseFloat(formData.maxAmount) : 0,
            duration: parseInt(formData.duration, 10),
            monthlyRoiMin: resolvedMonthlyMin,
            monthlyRoiMax: resolvedMonthlyMax,
            dailyRoi: resolvedDaily,
            lockPeriod: isStakingPlan ? parseInt(formData.lockPeriod, 10) : 0,
            status: Boolean(formData.status),
        };

        try {
            dispatch(setLoading(true));
            let res;
            if (isCreateMode) {
                res = await createPlanAdmin(payload);
            } else {
                res = await updatePlanAdmin(selectedPlan._id, payload);
            }

            if (res?.success) {
                toast.success(res.message);
                handleCloseModal();
                fetchPlans();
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
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (result.isConfirmed) {
            try {
                dispatch(setLoading(true));
                const res = await deletePlanAdmin(id);
                if (res?.success) {
                    toast.success(res.message);
                    fetchPlans();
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
            cell: (_, rowIndex) => (
                <span className="font-medium text-white">{rowIndex + 1}</span>
            ),
        },
        {
            header: "Title",
            accessor: "title",
            cell: (row) => <span className="font-medium text-white">{row.title}</span>,
        },
        {
            header: "Plan Type",
            accessor: "planType",
            cell: (row) => (
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {row.planType}
                </span>
            ),
        },
        {
            header: "Min ($)",
            accessor: "min",
            cell: (row) => <span className="text-white">{row.min}</span>,
        },
        {
            header: "Max ($)",
            accessor: "max",
            cell: (row) => <span className="text-white">{row.max || "∞"}</span>,
        },
        {
            header: "Daily (%)",
            accessor: "dailyRoi",
            cell: (row) => <span className="text-white font-semibold text-green-400">{row.dailyRoi}%</span>,
        },
        {
            header: "Duration",
            accessor: "duration",
            cell: (row) => <span className="text-white">{row.duration} Days</span>,
        },
        {
            header: "Status",
            accessor: "status",
            cell: (row) => (
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"}`}>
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
                        className="p-2 rounded bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                        title="Edit Plan"
                    >
                        <i className="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button
                        onClick={() => handleDeletePlan(row._id)}
                        className="p-2 rounded bg-red-600 hover:bg-red-500 text-white transition-colors"
                        title="Delete Plan"
                    >
                        <i className="fa-solid fa-trash"></i>
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6 sm:space-y-8 pt-2 sm:pt-4 pb-8 px-1 sm:px-2">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
                <div>
                    <span className="inline-block px-3 py-1 mb-2 bg-blue-500/10 text-blue-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20">
                        Admin Plan Manager
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Manage Investment Plans</h1>
                    <p className="text-slate-400 mt-1 text-xs sm:text-sm">
                        Configure Safenex Trading Income &amp; Fixed Staking Yield Plans.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    <div className="bg-slate-950/70 p-1 rounded-xl border border-white/10 flex">
                        <button
                            onClick={() => setViewType("grid")}
                            className={`px-3 sm:px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${viewType === "grid" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:text-white"}`}
                        >
                            <i className="fa-solid fa-grip text-xs"></i>
                            <span className="text-xs sm:text-sm font-medium">Cards</span>
                        </button>
                        <button
                            onClick={() => setViewType("table")}
                            className={`px-3 sm:px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${viewType === "table" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:text-white"}`}
                        >
                            <i className="fa-solid fa-table-list text-xs"></i>
                            <span className="text-xs sm:text-sm font-medium">Table</span>
                        </button>
                    </div>
                    <button
                        onClick={handleCreateNew}
                        className="flex-1 sm:flex-none justify-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/25 flex items-center gap-2 active:scale-95 cursor-pointer"
                    >
                        <i className="fa-solid fa-plus"></i>
                        New Plan
                    </button>
                </div>
            </div>

            {viewType === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                    {plans.map((plan) => (
                        <div key={plan._id} className="relative group">
                            <PlanCard
                                plan={plan}
                                onSelect={() => handleSelectPlan(plan)}
                                isAdmin={true}
                            />
                            <div className="absolute top-4 right-4 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10">
                                <button
                                    onClick={() => handleSelectPlan(plan)}
                                    className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg transition-colors shadow-lg cursor-pointer"
                                    title="Edit Plan"
                                >
                                    <i className="fa-solid fa-pen text-xs"></i>
                                </button>
                                <button
                                    onClick={() => handleDeletePlan(plan._id)}
                                    className="bg-red-600 hover:bg-red-500 text-white p-2 rounded-lg transition-colors shadow-lg cursor-pointer"
                                    title="Delete Plan"
                                >
                                    <i className="fa-solid fa-trash text-xs"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 p-2 sm:p-4 overflow-hidden">
                    <DataTable
                        data={plans}
                        columns={columns}
                    />
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
                    <div className="bg-slate-900/95 border border-white/15 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
                            <h2 className="text-lg sm:text-xl font-bold text-white">
                                {isCreateMode ? "Create New Plan" : "Edit Plan"}
                            </h2>
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="text-slate-400 hover:text-white p-1 cursor-pointer"
                            >
                                <i className="fa-solid fa-xmark text-lg"></i>
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm text-slate-400">Plan Type</label>
                                <select
                                    name="planType"
                                    value={formData.planType}
                                    onChange={handleFormChange}
                                    className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                >
                                    <option value="TRADING">Trading Income Plan (Monthly ROI)</option>
                                    <option value="STAKING">Fixed Staking Yield Plan</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm text-slate-400">Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleFormChange}
                                    placeholder="e.g. Trading Tier 1 ($10 - $1,000)"
                                    className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Monthly ROI Min (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="monthlyRoiMin"
                                        value={formData.monthlyRoiMin}
                                        onChange={handleFormChange}
                                        placeholder="e.g. 5"
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Monthly ROI Max (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="monthlyRoiMax"
                                        value={formData.monthlyRoiMax}
                                        onChange={handleFormChange}
                                        placeholder="e.g. 7"
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Duration (Days)</label>
                                    <input
                                        type="number"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleFormChange}
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Daily ROI (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="dailyRoi"
                                        value={formData.dailyRoi}
                                        onChange={handleFormChange}
                                        placeholder="e.g. 5.5"
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Min Amount ($)</label>
                                    <input
                                        type="number"
                                        name="minAmount"
                                        value={formData.minAmount}
                                        onChange={handleFormChange}
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm text-slate-400">Max Amount ($)</label>
                                    <input
                                        type="number"
                                        name="maxAmount"
                                        value={formData.maxAmount}
                                        onChange={handleFormChange}
                                        placeholder="Leave empty for no limit"
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-slate-700"
                                        onKeyDown={(e) => ['ArrowUp', 'ArrowDown', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                        onWheel={(e) => e.target.blur()}
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Lock Period (only show if STAKING plan) */}
                            {formData.planType === "STAKING" && (
                                <div className="space-y-1 bg-blue-900/20 p-4 rounded-lg border border-blue-800">
                                    <label className="text-sm text-blue-400">Lock Period</label>
                                    <select
                                        name="lockPeriod"
                                        value={formData.lockPeriod}
                                        onChange={handleFormChange}
                                        className="w-full p-2 rounded bg-slate-800 text-white border border-blue-700"
                                    >
                                        <option value="180">180 Days (6 Months • 5–7% / month)</option>
                                        <option value="360">360 Days (1 Year • 8–10% / month)</option>
                                        <option value="540">540 Days (1.5 Years • 10–12% / month)</option>
                                        <option value="720">720 Days (2 Years • 12–14% / month)</option>
                                    </select>
                                    <p className="text-xs text-blue-300 mt-1">
                                        Users cannot withdraw funds during the lock period.
                                    </p>
                                </div>
                            )}

                            <label className="flex items-center text-white gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="status"
                                    checked={formData.status}
                                    onChange={handleFormChange}
                                />
                                Active
                            </label>

                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded transition-colors"
                                >
                                    {isCreateMode ? "Create Plan" : "Update Plan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagePlans;
