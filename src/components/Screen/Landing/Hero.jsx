import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="hero relative min-h-screen bg-[#050510] overflow-hidden text-white">

      {/* Ambient background (SafePal Cosmic Violet + Safenex Electric Cyan) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7c3aed_0%,transparent_55%)] opacity-30" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,#0284c7_0%,transparent_60%)] opacity-25" />

      {/* ───────── EXTRA ANIMATED ELEMENTS ───────── */}
      <div className="pointer-events-none absolute inset-0">

        {/* OUTER ORBIT RING */}
        <div
          className="absolute top-1/2 left-1/2 h-[330px] w-[330px] sm:h-[580px] sm:w-[580px] rounded-full border border-violet-500/20"
          style={{ transform: "translate(-50%, -50%)", animation: "orbit 90s linear infinite" }}
        />

        {/* INNER ORBIT RING */}
        <div
          className="absolute top-1/2 left-1/2 h-[230px] w-[230px] sm:h-[380px] sm:w-[380px] rounded-full border border-indigo-400/20"
          style={{ transform: "translate(-50%, -50%)", animation: "orbitReverse 120s linear infinite" }}
        />

        {/* ORBITING DOTS */}
        <div className="absolute top-1/2 left-1/2">
          <span className="orbit-dot orbit-dot-1" />
          <span className="orbit-dot orbit-dot-2" />
          <span className="orbit-dot orbit-dot-3" />
        </div>

        {/* FLOATING SYMBOLS */}
        <div className="absolute top-28 left-24 text-blue-400 text-4xl" style={{ animation: "floatWave 7s ease-in-out infinite" }}>+</div>
        <div className="absolute bottom-32 right-28 text-pink-400 text-2xl" style={{ animation: "floatWaveAlt 6s ease-in-out infinite" }}>✦</div>

        {/* ROTATING TRIANGLE */}
        <div
          className="absolute bottom-24 right-40 w-0 h-0"
          style={{
            borderLeft: "16px solid transparent",
            borderRight: "16px solid transparent",
            borderBottom: "28px solid rgba(139,92,246,0.4)",
            animation: "slowSpin 40s linear infinite",
          }}
        />

        {/* GLASS BLOCK */}
        <div className="absolute top-40 right-32" style={{ animation: "slowSpinScale 45s linear infinite" }}>
          <div className="h-16 w-16 rotate-12 bg-white/10 backdrop-blur-xl rounded-xl shadow-[0_0_40px_rgba(255,255,255,0.15)]" />
        </div>

        {/* LIGHT STREAKS */}
        <div className="absolute top-0 left-1/4 h-full w-[2px] bg-gradient-to-b from-transparent via-violet-400/30 to-transparent animate-streak" />
        <div className="absolute top-0 right-1/3 h-full w-[1px] bg-gradient-to-b from-transparent via-pink-400/25 to-transparent animate-streak delay-500" />

        {/* SPARKLES */}
        <span className="sparkle sparkle-1" />
        <span className="sparkle sparkle-2" />
        <span className="sparkle sparkle-3" />

        {/* BREATHING GLOW ORBS */}
        <div className="absolute bottom-24 left-20 h-36 w-36 rounded-full bg-amber-500/20 blur-3xl animate-breath" />
        <div className="absolute top-24 right-20 h-24 w-24 rounded-full bg-blue-600/20 blur-2xl animate-breathSlow" />
      </div>

      {/* ───────── HERO CONTENT (CENTERED WITH NAVBAR SAFE OFFSET) ───────── */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 sm:px-6 pt-28 pb-14 sm:pt-32 sm:pb-16 text-center">
        <div className="max-w-4xl w-full" style={{ animation: "heroReveal 1.2s ease-out forwards" }}>
          {/* SAFEPAL COIN VISUAL EMBLEM */}
          <div className="relative mx-auto mb-5 w-20 h-20 sm:w-28 sm:h-28 flex items-center justify-center">
            <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-purple-600/40 via-violet-500/30 to-amber-400/30 blur-lg animate-pulse" />
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal Coin (SFP / SFNX)"
              className="relative w-full h-full rounded-full object-cover border-2 border-purple-400/60 shadow-[0_0_45px_rgba(139,92,246,0.65)] animate-[floatCoin_6s_ease-in-out_infinite]"
            />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-white to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_40px_rgba(56,189,248,0.45)]">
           Safenex World
          </h1>

          <p className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 sm:px-4 py-1.5 text-[11px] sm:text-sm font-semibold tracking-wider text-amber-300 uppercase">
            USDT &amp; SafePal Coin (SFP) Ecosystem • Invest • Earn • Grow
          </p>

          <p className="mt-6 text-2xl sm:text-3xl md:text-4xl leading-tight font-bold">
            Next-Generation <br />
            <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
              Decentralized &amp; Secure AI-Trading Protocol
            </span>
          </p>

          <p className="mt-5 text-sm sm:text-base md:text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
            Safenex World connects you with Audited Smart Contracts &amp; Advanced AI Algorithmic Trading on BNB Smart Chain (BEP-20) —
            where your USDT is deployed in global financial markets with 100% on-chain transparency and institutional-grade security.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-white/80">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 font-medium">
              ✓ Smart Contract Secured
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 font-medium">
              ✓ AI-Powered Trading
            </span>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 font-medium">
              ✓ Instant BEP-20 Payouts
            </span>
            <span className="rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 font-medium">
              ✓ 100% On-Chain Transparent
            </span>
          </div>

          <div className="mt-9 flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
            <Link
              to={"/register"}
              className="w-full sm:w-auto rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 font-bold px-9 py-3.5 shadow-[0_0_30px_rgba(245,158,11,0.55)] hover:scale-105 transition-all duration-300">
              Sign Up
            </Link>
            <Link
             to={"/login"}
              className="w-full sm:w-auto rounded-full bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] border border-cyan-300/45 text-white font-semibold px-9 py-3.5 shadow-[0_0_28px_rgba(124,58,237,0.5)] hover:brightness-110 hover:scale-105 transition-all duration-300">
              Login
            </Link>
          </div>
        </div>
      </div>

      {/* ───────── ANIMATIONS ───────── */}
      <style>{`
        @keyframes orbit { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
        @keyframes orbitReverse { from { transform: translate(-50%, -50%) rotate(360deg); } to { transform: translate(-50%, -50%) rotate(0deg); } }
        @keyframes floatWave { 50% { transform: translate(-12px, -24px); } }
        @keyframes floatWaveAlt { 50% { transform: translate(10px, -18px); } }
        @keyframes slowSpin { to { transform: rotate(360deg); } }
        @keyframes slowSpinScale { 50% { transform: rotate(180deg) scale(1.1); } }
        @keyframes heroReveal { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes streak { to { transform: translateY(-100%); } }
        @keyframes breath { 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breathSlow { 50% { transform: scale(1.2); opacity: 1; } }
        @keyframes floatCoin { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }

        .orbit-dot {
          position: absolute;
          top: -290px;
          left: -2px;
          width: 6px;
          height: 6px;
          background: #60a5fa;
          border-radius: 50%;
        }
        .orbit-dot-1 { animation: orbit 18s linear infinite; }
        .orbit-dot-2 { animation: orbit 26s linear infinite; background:#ec4899; }
        .orbit-dot-3 { animation: orbit 34s linear infinite; background:#a78bfa; }

        .sparkle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: white;
          opacity: 0;
          animation: sparkle 4s infinite;
        }
        .sparkle-1 { top: 20%; left: 30%; animation-delay: 0s; }
        .sparkle-2 { top: 60%; left: 70%; animation-delay: 1.5s; }
        .sparkle-3 { top: 40%; left: 80%; animation-delay: 3s; }

        @keyframes sparkle {
          50% { opacity: 1; }
        }
      `}</style>
    </section>
  );
};

export default Hero;
