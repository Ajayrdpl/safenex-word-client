import PhaseCard from "../../Global/PhaseCard";

const AboutSafenexWorld = () => {
  return (
    <section className="relative font-Wolff1 bg-black text-white py-16 sm:py-24 lg:py-32 overflow-hidden">
      {/* 🧠 Data flow beams */}
      <div className="data-beams">
        <span className="beam beam-1" />
        <span className="beam beam-2" />
        <span className="beam beam-3" />
      </div>

      {/* 🧩 HUD corners */}
      <div className="hud-frame">
        <span className="hud tl" />
        <span className="hud tr" />
        <span className="hud bl" />
        <span className="hud br" />
      </div>

      {/* 🌊 Signal wave */}
      <div className="signal-wave" />

      {/* Ambient glows */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-amber-500/15 blur-[140px]" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-600/15 blur-[140px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        {/* RIGHT : ABOUT CONTENT (FIRST ON MOBILE) */}
        <div className="order-1 lg:order-2 animate-fadeUp text-center lg:text-left">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            About{" "}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-blue-400 bg-clip-text text-transparent">
              Safenex World
            </span>
          </h2>

          <p className="text-white/70 leading-relaxed mb-6">
            Safenex World is a next-generation USDT-based investment platform,
            where your investment amount is traded in the global market and you
            earn profits from that trade using Blockchain &amp; AI technology.
          </p>

          <p className="text-white/70 leading-relaxed mb-6">
            Started from Germany, Safenex World is a BEP-20 and DApp-based
            decentralized platform fully operating on{" "}
            <span className="text-amber-400 font-semibold">BNB Chain</span> —
            built to deliver secure, transparent, and high-growth opportunities
            in the crypto market.
          </p>

          <p className="text-white/70 leading-relaxed">
            At <span className="text-amber-400 font-semibold">Safenex World</span>,
            it&apos;s not just a platform — it&apos;s a growth partner for your
            financial freedom.
          </p>

          {/* SafePal Coin Highlight Badge */}
          <div className="mt-7 inline-flex items-center gap-3.5 rounded-2xl border border-purple-400/25 bg-purple-950/30 px-4 py-2.5 shadow-[0_0_25px_rgba(139,92,246,0.18)]">
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal Coin"
              className="w-11 h-11 rounded-full object-cover border border-purple-400/50 shadow-[0_0_15px_rgba(168,85,247,0.45)]"
            />
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                SafePal Token Ecosystem
              </p>
              <p className="text-xs text-white/70">
                SFNX / SFP Token • Live Market Price • 1B Supply
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="mt-8 mx-auto lg:mx-0 h-px w-24 sm:w-32 bg-gradient-to-r from-amber-400 to-blue-500" />
        </div>

        {/* LEFT : PLATFORM PILLARS / HIGHLIGHTS (SECOND ON MOBILE) */}
        <div className="relative order-2 lg:order-1">
          {/* Glass background panel (desktop only) */}
          <div className="absolute inset-0 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hidden sm:block" />

          {/* Phase grid */}
          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10 p-4 sm:p-8">
            <div className="sm:rotate-[-6deg] sm:animate-floatSlow">
              <PhaseCard
                phase="Origin"
                title="Started in Germany"
                points={["Global vision built on decentralized trust"]}
              />
            </div>

            <div className="sm:translate-y-12 sm:rotate-[4deg] sm:animate-float">
              <PhaseCard
                phase="Network"
                title="BNB Chain (BEP-20)"
                points={["Fast, low-fee DApp & smart contract execution"]}
              />
            </div>

            <div className="sm:-translate-y-4 sm:rotate-[5deg] sm:animate-float">
              <PhaseCard
                phase="Tokenomics"
                title="SFNX Token ($1)"
                points={["1 Billion supply liquidity on BNB Chain"]}
              />
            </div>

            <div className="sm:translate-y-16 sm:rotate-[-4deg] sm:animate-floatSlow">
              <PhaseCard
                phase="Ecosystem"
                title="5 Income Streams"
                points={["Trading ROI, Direct, 10-Level, Staking & Rewards"]}
              />
            </div>
          </div>

          {/* Accent dots (desktop only) */}
          <span className="hidden sm:block absolute -top-3 -left-3 w-3 h-3 rounded-full bg-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.9)]" />
          <span className="hidden sm:block absolute -bottom-3 -right-3 w-3 h-3 rounded-full bg-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.9)]" />
        </div>
      </div>
    </section>
  );
};

export default AboutSafenexWorld;
