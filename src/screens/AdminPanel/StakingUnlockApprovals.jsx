import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { setLoading } from "../../redux/slices/loadingSlice";
import DataTable from "../../components/Screen/UserPanel/DataTable";
import StatCard from "../../components/Screen/UserPanel/StatCard";
import {
  getAdminStakedInvestments,
  approveStakedUnlock,
} from "../../api/admin.api";

const STATUS_BADGES = {
  LOCKED: {
    label: "Locked",
    cls: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  PENDING_APPROVAL: {
    label: "Matured - Pending Approval",
    cls: "bg-blue-500/20 text-blue-300 border border-blue-400/40",
  },
  APPROVED: {
    label: "Approved for Withdrawal",
    cls: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    cls: "bg-slate-600/25 text-slate-300 border border-slate-500/30",
  },
};

const StakingUnlockApprovals = () => {
  const dispatch = useDispatch();
  const [stakes, setStakes] = useState([]);
  const [summary, setSummary] = useState({
    totalLocked: 0,
    totalPendingApproval: 0,
    totalApproved: 0,
    totalWithdrawn: 0,
    pendingCount: 0,
  });
  const [filterTab, setFilterTab] = useState("ALL");

  const fetchStakes = async () => {
    try {
      dispatch(setLoading(true));
      const res = await getAdminStakedInvestments();
      if (res?.success) {
        setStakes(res?.data?.stakes || []);
        setSummary(res?.data?.summary || {});
      } else {
        setStakes([]);
        toast.error(res?.message || "Failed to fetch staked investments");
      }
    } catch (error) {
      toast.error("Failed to fetch staked investments");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchStakes();
  }, []);

  const handleApproveUnlock = async (row) => {
    const confirm = await Swal.fire({
      title: "Approve Principal Unlock?",
      html: `
        <div class="text-sm text-left space-y-1">
          <p><strong>User:</strong> ${row?.user?.username || "N/A"} (${row?.user?.id || ""})</p>
          <p><strong>Plan:</strong> ${row?.planTitle}</p>
          <p><strong>Principal Amount:</strong> $${Number(row?.remainingPrincipal || 0).toFixed(2)}</p>
          <p><strong>Lock Completed:</strong> ${new Date(row?.unlockDate).toLocaleDateString()}</p>
          <p class="mt-2 text-emerald-400">Once approved, the user can withdraw this principal from their Withdrawal page.</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      confirmButtonText: "Yes, Approve Unlock",
    });

    if (!confirm.isConfirmed) return;

    try {
      dispatch(setLoading(true));
      const res = await approveStakedUnlock(row._id);
      if (res?.success) {
        toast.success(res.message || "Staked principal approved for withdrawal!");
        fetchStakes();
      } else {
        toast.error(res?.message || "Approval failed");
      }
    } catch (error) {
      toast.error("Approval failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const filteredStakes =
    filterTab === "ALL"
      ? stakes
      : stakes.filter((s) => s.approvalStatus === filterTab);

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
          <span className="font-semibold text-white block">
            {row?.user?.username || "N/A"}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {row?.user?.id || ""}
          </span>
        </div>
      ),
      searchValue: (row) => `${row?.user?.username || ""} ${row?.user?.id || ""}`,
    },
    {
      header: "Staking Plan",
      accessor: "planTitle",
      cell: (row) => (
        <div>
          <span className="font-semibold text-amber-300 block text-nowrap">
            {row?.planTitle}
          </span>
          <span className="text-[11px] text-emerald-400 font-medium">
            {row?.monthlyPercent}% / month ({row?.lockDays} Days)
          </span>
        </div>
      ),
    },
    {
      header: "Staked Amount",
      accessor: "amount",
      cell: (row) => (
        <div className="text-nowrap">
          <span className="font-bold text-white block">
            $ {Number(row?.amount || 0).toFixed(2)}
          </span>
          {Number(row?.withdrawnAmount || 0) > 0 && (
            <span className="text-[10px] text-slate-400">
              Remaining: ${Number(row?.remainingPrincipal || 0).toFixed(2)}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Lock Timeline",
      accessor: "unlockDate",
      cell: (row) => (
        <div className="text-xs text-slate-300 text-nowrap">
          <div>Start: {new Date(row?.startDate).toLocaleDateString()}</div>
          <div>End: {new Date(row?.unlockDate).toLocaleDateString()}</div>
          <div className="text-[10px] text-amber-300 font-semibold mt-0.5">
            {row?.isTimeCompleted
              ? "Lock Time Completed"
              : `${row?.daysRemaining} days left`}
          </div>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: "approvalStatus",
      cell: (row) => {
        const badge = STATUS_BADGES[row.approvalStatus] || STATUS_BADGES.LOCKED;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold text-nowrap ${badge.cls}`}>
            {badge.label}
          </span>
        );
      },
    },
    {
      header: "Action",
      accessor: "action",
      className: "text-right",
      cell: (row) => {
        if (row.approvalStatus === "PENDING_APPROVAL") {
          return (
            <button
              onClick={() => handleApproveUnlock(row)}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-bold px-3.5 py-1.5 rounded-xl text-xs cursor-pointer text-nowrap shadow-md"
            >
              Approve Unlock
            </button>
          );
        }
        if (row.approvalStatus === "APPROVED") {
          return (
            <span className="text-xs text-emerald-400 font-semibold text-nowrap">
              Approved ({row?.stakeApprovedAt ? new Date(row.stakeApprovedAt).toLocaleDateString() : "OK"})
            </span>
          );
        }
        if (row.approvalStatus === "WITHDRAWN") {
          return <span className="text-xs text-slate-400">Completed</span>;
        }
        return (
          <span className="text-xs text-amber-300/70 italic text-nowrap">
            Locked ({row?.daysRemaining}d)
          </span>
        );
      },
    },
  ];

  const cards = [
    {
      title: "Matured (Pending Approval)",
      value: `$ ${Number(summary.totalPendingApproval || 0).toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/clock.png",
    },
    {
      title: "Currently Locked",
      value: `$ ${Number(summary.totalLocked || 0).toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/lock.png",
    },
    {
      title: "Admin Approved (Withdrawable)",
      value: `$ ${Number(summary.totalApproved || 0).toFixed(2)}`,
      icon: "https://img.icons8.com/3d-fluency/94/ok.png",
    },
  ];

  return (
    <div className="space-y-6 pt-2 pb-10 px-1 sm:px-2">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-4 bg-slate-900/50 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur-xl">
        <div>
          <span className="inline-block px-3 py-1 mb-2 bg-amber-500/10 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-500/20">
            Admin Principal Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            STAKING UNLOCK <span className="text-amber-400">APPROVALS</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Staked principal unlocks for withdrawal only after lock completion and Admin approval.
          </p>
        </div>

        <div className="bg-slate-950/70 p-1 rounded-2xl border border-white/10 flex flex-wrap gap-1 self-start lg:self-auto">
          {[
            { id: "ALL", label: "All" },
            { id: "PENDING_APPROVAL", label: `Pending (${summary.pendingCount || 0})` },
            { id: "LOCKED", label: "Locked" },
            { id: "APPROVED", label: "Approved" },
            { id: "WITHDRAWN", label: "Withdrawn" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                filterTab === tab.id
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} iconImage={c.icon} />
        ))}
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-2 sm:p-4">
        <DataTable
          title="Staked Principal Investments"
          columns={columns}
          data={filteredStakes}
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default StakingUnlockApprovals;
