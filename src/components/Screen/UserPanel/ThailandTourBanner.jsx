import { CalendarDays, Coins, Moon, Plane, Users } from "lucide-react";

// Last moment of the offer: 15 Feb 2027, India time
const OFFER_END = new Date("2027-02-15T23:59:59+05:30");

const ThailandTourBanner = () => {
  if (Date.now() > OFFER_END.getTime()) return null;

  const conditions = [
    { icon: Coins, label: "Self Staking", value: "$100 & Above" },
    { icon: Users, label: "Direct Business", value: "$6,000" },
  ];

  return (
    <section
      aria-labelledby="thailand-tour-title"
      className="relative overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-[#0B3B5C] via-[#0E5A6B] to-[#7A3E12] p-5 sm:p-7 shadow-[0_0_35px_rgba(251,191,36,0.3)]"
    >
      <Plane
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 sm:h-56 sm:w-56 text-white/10"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950">
            Special Offer
          </span>
          <h2
            id="thailand-tour-title"
            className="mt-3 text-3xl sm:text-4xl font-black text-white"
          >
            Thailand Tour
          </h2>
          <div className="mt-3 space-y-1.5 text-sm sm:text-base font-semibold text-white">
            <p className="flex items-center gap-2">
              <Moon aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
              3 Nights / 4 Days
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
              15 Dec 2026 to 15 Feb 2027
            </p>
          </div>
        </div>

        <div className="w-full lg:w-auto">
          <p className="mb-2.5 text-sm font-bold text-amber-200">How to qualify</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {conditions.map(({ icon, label, value }) => {
              const Icon = icon;
              return (
              <li
                key={label}
                className="flex items-center gap-3 rounded-xl border border-white/20 bg-black/35 px-4 py-3.5"
              >
                <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-amber-300" />
                <div>
                  <p className="text-xs text-white/80">{label}</p>
                  <p className="text-lg font-extrabold text-white whitespace-nowrap">{value}</p>
                </div>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ThailandTourBanner;
