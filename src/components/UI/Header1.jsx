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
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 h-16 sm:h-20 px-3 sm:px-4 flex items-center justify-between gap-2 bg-black/90 backdrop-blur-lg border-b border-gray-800">
        {/* Logo */}
        <div
          className="flex items-center cursor-pointer group shrink-0"
          onClick={() => navigate(LandingRouters.DASHBOARD)}
          aria-label="Go to dashboard"
        >
          <div className="flex items-center justify-center px-2 py-1 rounded-xl bg-white/[0.04] backdrop-blur-md border border-white/10 group-hover:border-amber-400/40 transition-all duration-300">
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
    border border-blue-400/50
    bg-blue-400/5
    text-blue-300
    transition-all duration-300
    hover:bg-blue-400/10
    hover:border-blue-400
    hover:shadow-lg hover:shadow-blue-400/20
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-blue-400/40
  "
>
  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 group-hover:scale-110 transition" />
  <span
    className="
      bg-gradient-to-r from-blue-300 via-blue-400 to-sky-400
      bg-clip-text text-transparent
    "
  >
    Signup
  </span>
</button>


<button
  onClick={() => navigate(LandingRouters.USER_LOGIN)}
  className="
    group relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 rounded-xl text-xs sm:text-sm font-semibold
    text-white
    bg-gradient-to-r from-blue-400 via-sky-400 to-blue-500
    border border-blue-400/60
    transition-all duration-300
    hover:shadow-xl hover:shadow-blue-500/30
    hover:brightness-110
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-blue-400/40
  "
>
  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:scale-110 transition" />
  Login
</button>

        </div>
      </header>

      {/* ================= Desktop Header ================= */}
      <header className="hidden lg:flex fixed top-0 inset-x-0 z-50 h-20 px-8 items-center justify-between
                         bg-black/80 backdrop-blur-xl border-b border-gray-800">
        {/* Logo with glow */}
        <div
          className="relative cursor-pointer flex items-center group"
          onClick={() => navigate(LandingRouters.DASHBOARD)}
          aria-label="Go to dashboard"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-400/20 via-blue-500/20 to-amber-300/20
                          blur-2xl opacity-40 group-hover:opacity-60 transition" />
          <div className="relative z-10 flex items-center justify-center px-3.5 py-1.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-white/10 group-hover:border-amber-400/40 group-hover:shadow-[0_0_15px_rgba(255,184,0,0.2)] transition-all duration-300">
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
    border border-blue-400/50
    bg-blue-400/5
    text-blue-300
    transition-all duration-300
    hover:bg-blue-400/10
    hover:border-blue-400
    hover:shadow-lg hover:shadow-blue-400/20
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-blue-400/40
  "
>
  <UserPlus className="w-4 h-4 text-blue-400 group-hover:scale-110 transition" />
  <span
    className="
      bg-gradient-to-r from-blue-300 via-blue-400 to-sky-400
      bg-clip-text text-transparent
    "
  >
    Sign up
  </span>
</button>

<button
  onClick={() => navigate(LandingRouters.USER_LOGIN)}
  className="
    group relative flex items-center gap-2 px-6 h-10 rounded-xl font-semibold
    text-white
    bg-gradient-to-r from-blue-400 via-sky-400 to-blue-500
    border border-blue-400/60
    transition-all duration-300
    hover:shadow-xl hover:shadow-blue-500/30
    hover:brightness-110
    active:scale-95
    focus:outline-none focus:ring-2 focus:ring-blue-400/40
  "
>
  <LogIn className="w-4 h-4 group-hover:scale-110 transition" />
  Login
</button>

        </div>
      </header>
    </>
  );
};

export default Header1;
