/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Coins,
  Plane,
  Users,
  X,
} from "lucide-react";
import {
  AuthenticatedUserRouters,
  LandingRouters,
} from "../../constants/routes";

/**
 * Promotional modal for the Safenex World Thailand Bonanza (3 Nights / 4 Days).
 * Rendered on both the public website and the authenticated User Panel after login.
 */
const ThailandTripModal = ({ open, onClose, variant = "landing" }) => {
  const navigate = useNavigate();

  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const isUserPanel = variant === "user";

  const handlePrimaryAction = () => {
    onClose?.();
    navigate(
      isUserPanel
        ? AuthenticatedUserRouters.STAKING_PLANS
        : LandingRouters.USER_REGISTER
    );
  };

  const perks = [
    "Air Travel Support",
    "Luxury Hotel Stay",
    "Sightseeing Tours",
    "Delicious Food",
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="thailand-trip-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-amber-400/45 bg-[#070614] shadow-[0_0_65px_rgba(251,191,36,0.28),0_0_35px_rgba(124,58,237,0.3)]">
        {/* Top Accent Glow */}
        <div className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Thailand Trip Popup"
          className="absolute top-3 right-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/60 bg-black/75 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-amber-300 hover:bg-amber-400 hover:text-slate-950 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Official Thailand Bonanza Banner Image */}
        <div className="relative w-full bg-[#040714]">
          <img
            src="/Thiland-trip.jpeg"
            alt="Safenex World Thailand Bonanza - 3 Nights 4 Days"
            className="block w-full h-auto max-h-[58vh] object-contain mx-auto select-none"
          />
        </div>

        {/* Structured Details & Action Footer */}
        <div className="p-4 sm:p-6 bg-gradient-to-b from-[#0C0B22] via-[#090819] to-[#050510] border-t border-amber-400/25 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wide text-amber-300">
                <Plane className="h-3.5 w-3.5" />
                Thailand Bonanza • 3 Nights / 4 Days
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <CalendarDays className="h-3.5 w-3.5" />
              Dec 15 – Feb 15
            </span>
          </div>

          <h2 id="thailand-trip-modal-title" className="sr-only">
            Safenex World Thailand Bonanza Offer
          </h2>

          {/* Qualification Target Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-violet-400/30 bg-white/[0.03] px-3.5 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300">
                <Coins className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">Self ID Target</p>
                <p className="text-base sm:text-lg font-extrabold text-white">
                  $100
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-white/[0.03] px-3.5 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 border border-cyan-400/30 text-cyan-300">
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">Direct Business</p>
                <p className="text-base sm:text-lg font-extrabold text-white">
                  $6,000
                </p>
              </div>
            </div>
          </div>

          {/* Trip Perks */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-slate-300">
            {perks.map((perk) => (
              <span key={perk} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                {perk}
              </span>
            ))}
          </div>

          {/* CTA Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_4px_22px_rgba(251,191,36,0.35)] transition hover:brightness-105 active:scale-[0.99] cursor-pointer"
            >
              <span>
                {isUserPanel ? "Stake & Qualify Now" : "Join & Qualify Now"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700/80 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-white/[0.08] cursor-pointer"
            >
              {isUserPanel ? "Continue to Dashboard" : "Explore Website"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ThailandTripModal;
