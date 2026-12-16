import React, { useEffect, useMemo, useRef, useState } from "react";
import { getMoneySymbol } from "../../utils/additionalFunc";
import { useDispatch } from "react-redux";
import { setLoading } from "../../redux/slices/loadingSlice";
import { toast } from "react-toastify";
import { AddUserFund, getAllUsers, getPlanInfoAdmin } from "../../api/admin.api";
import { Search, User, Layers, DollarSign, ChevronDown, Check, X, Lock, TrendingUp } from "lucide-react";

const PLAN_TYPES = [
  {
    value: "STAKING",
    label: "Staking",
    hint: "Principal locked for 365 days",
    icon: Lock,
    activeClass: "border-amber-400 bg-amber-500/15 text-amber-300",
  },
  {
    value: "TRADING",
    label: "Trading",
    hint: "Monthly trading plans",
    icon: TrendingUp,
    activeClass: "border-blue-400 bg-blue-500/15 text-blue-300",
  },
];

const AddFund = () => {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [planType, setPlanType] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [amount, setAmount] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        dispatch(setLoading(true));
        const [usersRes, plansRes] = await Promise.all([
          getAllUsers(),
          getPlanInfoAdmin(),
        ]);

        const userList = usersRes?.data || [];
        setUsers(Array.isArray(userList) ? userList : []);

        const planList = (plansRes?.data || []).filter((p) => p.status !== false);
        setPlans(planList);
      } catch (error) {
        console.error("Error loading users/plans:", error);
        toast.error("Failed to load users or plans");
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchInitialData();
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users.slice(0, 50);
    return users
      .filter((u) => {
        const name = (u.username || "").toLowerCase();
        const id = (u.id || "").toLowerCase();
        const wallet = (u.account || "").toLowerCase();
        const email = (u.email || "").toLowerCase();
        return (
          name.includes(q) ||
          id.includes(q) ||
          wallet.includes(q) ||
          email.includes(q)
        );
      })
      .slice(0, 50);
  }, [users, userSearch]);

  const planTypeLabel = PLAN_TYPES.find((type) => type.value === planType)?.label || "";

  const visiblePlans = useMemo(
    () =>
      plans
        .filter((plan) => plan.planType === planType)
        .sort(
          (a, b) =>
            Number(a.minAmount || 0) - Number(b.minAmount || 0) ||
            Number(a.monthlyRoiMin || 0) - Number(b.monthlyRoiMin || 0)
        ),
    [plans, planType]
  );

  const selectedPlan = useMemo(
    () => plans.find((p) => p._id === selectedPlanId) || null,
    [plans, selectedPlanId]
  );

  const handlePlanTypeChange = (type) => {
    if (type === planType) return;
    setPlanType(type);
    setSelectedPlanId("");
    setAmount("");
  };

  const handlePlanChange = (e) => {
    const planId = e.target.value;
    setSelectedPlanId(planId);
    const plan = plans.find((p) => p._id === planId);
    if (plan) {
      const currentNum = Number(amount || 0);
      const minAmt = Number(plan.minAmount || 0);
      const maxAmt = Number(plan.maxAmount || 0);
      if (
        !amount ||
        (minAmt > 0 && currentNum < minAmt) ||
        (maxAmt > 0 && currentNum > maxAmt)
      ) {
        setAmount(String(minAmt || 10));
      }
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setUserSearch(`${user.username || "User"} (${user.id || user.account?.slice(0, 8)})`);
    setIsUserDropdownOpen(false);
  };

  const clearSelectedUser = () => {
    setSelectedUser(null);
    setUserSearch("");
    setIsUserDropdownOpen(true);
  };

  const handleAddUserFund = async (e) => {
    e.preventDefault();
    if (!selectedUser) {
      toast.error("Please select a user from the dropdown");
      return;
    }
    if (!planType) {
      toast.error("Please select Staking or Trading");
      return;
    }
    if (!selectedPlan) {
      toast.error(`Please select a ${planTypeLabel.toLowerCase()} plan`);
      return;
    }

    const numberAmount = Number(amount);
    if (!numberAmount || numberAmount < 10) {
      toast.error("Minimum investment amount is $10");
      return;
    }
    if (planType === "STAKING" && numberAmount % 10 !== 0) {
      toast.error("Staking amount must be in multiples of $10 (e.g. $10, $20, $30)");
      return;
    }
    if (numberAmount < selectedPlan.minAmount) {
      toast.error(`Minimum amount for ${selectedPlan.title} is $${selectedPlan.minAmount}`);
      return;
    }
    if (selectedPlan.maxAmount > 0 && numberAmount > selectedPlan.maxAmount) {
      toast.error(`Maximum amount for ${selectedPlan.title} is $${selectedPlan.maxAmount}`);
      return;
    }

    dispatch(setLoading(true));
    try {
      const res = await AddUserFund({
        userId: selectedUser._id,
        username: selectedUser.username || selectedUser.id,
        planId: selectedPlanId,
        planType,
        amount: numberAmount,
      });

      if (res?.success) {
        toast.success(res?.message || "Fund & investment added successfully");
        setUsers((prev) =>
          prev.map((u) =>
            u._id === selectedUser._id
              ? {
                  ...u,
                  investment: Number(u.investment || 0) + numberAmount,
                  active: { ...(u.active || {}), isActive: true },
                }
              : u
          )
        );
        setAmount("");
        setSelectedPlanId("");
        setPlanType("");
        setSelectedUser(null);
        setUserSearch("");
      } else {
        toast.error(res?.message || "Something went wrong");
      }
    } catch (error) {
      console.error("Error submitting fund:", error);
      toast.error(error?.response?.data?.message || error?.message || "Server Error");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="pt-2 pb-10 px-1 sm:px-2">
      <div className="max-w-3xl mx-auto bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-8 shadow-2xl">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-white/10">
          <span className="inline-block px-3 py-1 mb-2 bg-blue-500/10 text-blue-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20">
            Admin Investment
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Add Fund &amp; Invest for User
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Select a user, choose Staking or Trading, then pick a plan. 8% Direct Referral Income is distributed automatically to the sponsor.
          </p>
        </div>

        <form onSubmit={handleAddUserFund} className="space-y-5">
          {/* Searchable User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="text-xs sm:text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" />
              Select User (Search by Username, ID, or Wallet)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onFocus={() => setIsUserDropdownOpen(true)}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setSelectedUser(null);
                  setIsUserDropdownOpen(true);
                }}
                placeholder="Search user..."
                className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl py-3 pl-10 pr-16 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
              />
              {selectedUser ? (
                <button
                  type="button"
                  onClick={clearSelectedUser}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-400 p-1 cursor-pointer"
                  title="Clear selection"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
            </div>

            {isUserDropdownOpen && (
              <div className="absolute z-30 mt-2 w-full max-h-60 overflow-y-auto rounded-2xl bg-slate-900 border border-white/15 shadow-2xl divide-y divide-white/5">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => {
                    const isSelected = selectedUser?._id === u._id;
                    const isBlocked = u.active?.isBlocked;
                    const isActive = u.active?.isActive;
                    const statusLabel = isBlocked ? "Blocked" : isActive ? "Active" : "Inactive";
                    const statusClass = isBlocked
                      ? "bg-red-500/15 text-red-400 border-red-500/30"
                      : isActive
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/30";
                    return (
                      <button
                        key={u._id}
                        type="button"
                        onClick={() => handleSelectUser(u)}
                        className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-blue-600/15 transition-colors cursor-pointer ${
                          isSelected ? "bg-blue-600/20" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white text-sm truncate">
                              {u.username || "Unnamed"}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-white/10">
                              {u.id || "N/A"}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
                              {statusLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate mt-0.5 font-mono">
                            {u.account || u.email || "No wallet"}
                          </p>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-slate-400">
                    No matching users found
                  </div>
                )}
              </div>
            )}

            {selectedUser && (
              <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-2.5 text-xs text-blue-200">
                <span>
                  <strong className="text-white">User:</strong> {selectedUser.username}
                </span>
                <span>•</span>
                <span>
                  <strong className="text-white">ID:</strong> {selectedUser.id}
                </span>
                <span>•</span>
                <span>
                  <strong className="text-white">Status:</strong>{" "}
                  <span
                    className={`font-bold ${
                      selectedUser.active?.isBlocked
                        ? "text-red-400"
                        : selectedUser.active?.isActive
                        ? "text-emerald-400"
                        : "text-amber-300"
                    }`}
                  >
                    {selectedUser.active?.isBlocked
                      ? "Blocked"
                      : selectedUser.active?.isActive
                      ? "Active"
                      : "Inactive"}
                  </span>
                </span>
                <span>•</span>
                <span>
                  <strong className="text-white">Current Investment:</strong>{" "}
                  {getMoneySymbol()}{Number(selectedUser.investment || 0).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Investment type */}
          <fieldset>
            <legend className="text-xs sm:text-sm font-semibold text-slate-300 mb-2">
              Investment Type
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {PLAN_TYPES.map(({ value, label, hint, icon: Icon, activeClass }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={planType === value}
                  onClick={() => handlePlanTypeChange(value)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                    planType === value
                      ? activeClass
                      : "border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="block text-[11px] text-slate-400">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Plans of the chosen type only */}
          {planType && (
          <div>
            <label className="text-xs sm:text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Select {planTypeLabel} Plan
            </label>
            <select
              value={selectedPlanId}
              onChange={handlePlanChange}
              className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
            >
              <option value="">
                {visiblePlans.length > 0
                  ? `-- Choose a ${planTypeLabel} Plan --`
                  : `No active ${planTypeLabel.toLowerCase()} plan`}
              </option>
              {visiblePlans.map((plan) => (
                <option key={plan._id} value={plan._id}>
                  {plan.title} — {getMoneySymbol()}
                  {plan.minAmount} to{" "}
                  {plan.maxAmount > 0 ? `${getMoneySymbol()}${plan.maxAmount}` : "Above"} (
                  {plan.monthlyRoiMin
                    ? `${plan.monthlyRoiMin}${plan.monthlyRoiMax ? `–${plan.monthlyRoiMax}` : ""}%/mo`
                    : `${plan.dailyRoi}%/day`}
                  )
                </option>
              ))}
            </select>

            {selectedPlan && (
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs">
                <div>
                  <span className="text-slate-400 block">Min / Max</span>
                  <span className="text-white font-semibold">
                    {getMoneySymbol()}{selectedPlan.minAmount} –{" "}
                    {selectedPlan.maxAmount > 0 ? `${getMoneySymbol()}${selectedPlan.maxAmount}` : "∞"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">ROI</span>
                  <span className="text-emerald-300 font-semibold">
                    {selectedPlan.monthlyRoiMin
                      ? `${selectedPlan.monthlyRoiMin}–${selectedPlan.monthlyRoiMax}% / mo`
                      : `${selectedPlan.dailyRoi}% / day`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">
                    {selectedPlan.planType === "STAKING" ? "Lock Period" : "Cycle"}
                  </span>
                  <span className="text-amber-300 font-semibold">
                    {selectedPlan.planType === "STAKING"
                      ? `${selectedPlan.lockPeriod || selectedPlan.duration} Days`
                      : `${selectedPlan.duration} Days`}
                  </span>
                </div>
              </div>
            )}
          </div>
          )}

          {/* Fund Amount */}
          <div>
            <label className="text-xs sm:text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Investment Amount ({getMoneySymbol()})
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount (min $10)"
              className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 appearance-none"
              onKeyDown={(e) =>
                ["ArrowUp", "ArrowDown", "e", "E", "+", "-"].includes(e.key) &&
                e.preventDefault()
              }
              onWheel={(e) => e.target.blur()}
              min="0"
            />
            {Number(amount) >= 10 && selectedUser?.sponsor && (
              <p className="mt-2 text-xs text-emerald-400">
                Sponsor will immediately receive{" "}
                <strong>
                  {getMoneySymbol()}{(Number(amount) * 0.08).toFixed(2)}
                </strong>{" "}
                (8% Direct Referral Income).
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white py-3.5 rounded-xl font-bold text-base transition-all shadow-lg shadow-blue-600/25 cursor-pointer active:scale-[0.99]"
          >
            Confirm {planTypeLabel} Investment {amount ? `${getMoneySymbol()}${amount}` : ""}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddFund;
