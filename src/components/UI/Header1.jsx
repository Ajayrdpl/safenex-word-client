import React from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, LogIn } from "lucide-react";
import { LandingRouters } from "../../constants/routes";
import { MainContent } from "../../constants/mainContent";

const Header1 = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* ================= Mobile Header ================= */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 h-16 sm:h-20 px-3 sm:px-4 flex items-center justify-between gap-2 bg-[#050510]/90 backdrop-blur-xl border-b border-violet-500/20">
        {/* Logo */}
        <div
          className="flex items-center cursor-pointer group shrink-0"
          onClick={() => navigate(LandingRouters.DASHBOARD)}
          aria-label="Go to dashboard"
        >
          <div className="flex items-center justify-center px-2.5 py-1 rounded-xl bg-white/[0.04] backdrop-blur-md border border-amber-400/20 group-hover:border-amber-400/50 transition-all duration-300">
            <img
              src={MainContent.fullLogo}
              alt={`${MainContent.appName} Logo`}
              className="h-8 sm:h-10 w-auto max-w-[125px] sm:max-w-[170px] object-contain drop-shadow"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
  onClick={() => navigate(LandingRouters.USER_REGISTER)}
  className="
    group relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 rounded-xl text-xs sm:text-sm font-semibold
    border border-amber-400/45
    bg-amber-400/10
    text-amber-300
    transition-all duration-300
    hover:bg-amber-400/20
    hover:border-amber-300
    hover:shadow-[0_0_18px_rgba(255,184,0,0.3)]
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-amber-400/40 cursor-pointer
  "
>
  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 group-hover:scale-110 transition" />
  <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-400 bg-clip-text text-transparent">
    Signup
  </span>
</button>


<button
  onClick={() => navigate(LandingRouters.USER_LOGIN)}
  className="
    group relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 rounded-xl text-xs sm:text-sm font-semibold
    text-white
    bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4]
    border border-cyan-300/45
    shadow-[0_4px_18px_rgba(124,58,237,0.45)]
    transition-all duration-300
    hover:shadow-[0_6px_24px_rgba(124,58,237,0.65),0_0_14px_rgba(56,189,248,0.4)]
    hover:brightness-110
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-cyan-400/40 cursor-pointer
  "
>
  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 group-hover:scale-110 transition" />
  Login
</button>

        </div>
      </header>

      {/* ================= Desktop Header ================= */}
      <header className="hidden lg:flex fixed top-0 inset-x-0 z-50 h-20 px-8 items-center justify-between
                         bg-[#050510]/85 backdrop-blur-xl border-b border-violet-500/20">
        {/* Logo with glow */}
        <div
          className="relative cursor-pointer flex items-center group"
          onClick={() => navigate(LandingRouters.DASHBOARD)}
          aria-label="Go to dashboard"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-400/20 via-cyan-400/20 to-violet-500/20
                          blur-2xl opacity-45 group-hover:opacity-75 transition" />
          <div className="relative z-10 flex items-center justify-center px-3.5 py-1.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-amber-400/20 group-hover:border-amber-400/50 group-hover:shadow-[0_0_18px_rgba(255,184,0,0.22)] transition-all duration-300">
            <img
              src={MainContent.fullLogo}
              alt={`${MainContent.appName} Logo`}
              className="relative z-10 h-10 md:h-12 w-auto max-w-[190px] object-contain drop-shadow"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
  onClick={() => navigate(LandingRouters.USER_REGISTER)}
  className="
    group relative flex items-center gap-2 px-6 h-10 rounded-xl font-semibold
    border border-amber-400/45
    bg-amber-400/10
    text-amber-300
    transition-all duration-300
    hover:bg-amber-400/20
    hover:border-amber-300
    hover:shadow-[0_0_20px_rgba(255,184,0,0.3)]
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-amber-400/40 cursor-pointer
  "
>
  <UserPlus className="w-4 h-4 text-amber-300 group-hover:scale-110 transition" />
  <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-400 bg-clip-text text-transparent">
    Sign up
  </span>
</button>

<button
  onClick={() => navigate(LandingRouters.USER_LOGIN)}
  className="
    group relative flex items-center gap-2 px-6 h-10 rounded-xl font-semibold
    text-white
    bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4]
    border border-cyan-300/45
    shadow-[0_4px_20px_rgba(124,58,237,0.45)]
    transition-all duration-300
    hover:shadow-[0_6px_26px_rgba(124,58,237,0.65),0_0_16px_rgba(56,189,248,0.4)]
    hover:brightness-110
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-cyan-400/40 cursor-pointer
  "
>
  <LogIn className="w-4 h-4 text-amber-300 group-hover:scale-110 transition" />
  Login
</button>

        </div>
      </header>
    </>
  );
};

export default Header1;
