import { Link } from "react-router-dom";

const FAQCard = ({ title, desc, rotate }) => {
  return (
    <div
      className={`
        font-Wolff1
        relative bg-white/5 border border-white/10
        backdrop-blur-xl rounded-2xl p-6
        ${rotate}
        shadow-[0_25px_80px_rgba(0,0,0,0.7)]
        hover:rotate-0 transition duration-300
      `}
    >
      <h3 className="text-lg font-semibold text-purple-300 mb-3">{title}</h3>

      <p className="text-sm text-white/60 leading-relaxed">{desc}</p>

      {/* Speech notch */}
      <span
        className="
          absolute -bottom-3 left-10
          w-6 h-6 bg-white/5
          border-b border-r border-white/10
          rotate-45
        "
      />
    </div>
  );
};

const JoinMovement = () => {
  return (
    <section className="relative bg-black text-white py-16 sm:py-24 lg:py-32 overflow-hidden">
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

      <div className="max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
        {/* LEFT CONTENT */}
        <div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-purple-300 mb-4 sm:mb-6">
            Join the Movement
          </h2>

          <p className="text-white/70 mb-4">
            Be part of the next digital revolution.
          </p>

          <p className="text-white/60 leading-relaxed max-w-md mb-8 sm:mb-10">
            Whether you’re a visionary, developer, or believer in intelligent
            decentralization — Safenex World gives you the power to shape the future.
          </p>

          {/* CTA */}
          <Link
            to="/register"
            className="
            group inline-flex items-center gap-3
            rounded-full border border-purple-400/40
            px-7 py-3 text-sm font-medium
            hover:bg-purple-500/10 transition
          "
          >
            Get Started Now
            <span className="group-hover:translate-x-1 transition">↗</span>
          </Link>
        </div>

        {/* RIGHT FAQ CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
          <FAQCard
            title="What is Safenex World?"
            desc="Safenex World is a USDT-based decentralized investment platform started from Germany, combining Blockchain and AI technology for global market trading."
            rotate="sm:-rotate-6"
          />

          <FAQCard
            title="What is the SFNX token?"
            desc="SFNX (Safepal Token) is Safenex World's BEP-20 token on BNB Chain with a 1 Billion supply liquidity and $1 token valuation."
            rotate="sm:rotate-3"
          />

          <FAQCard
            title="How can I earn on Safenex?"
            desc="Earn through 5 streams: Monthly Trading Income (5%–13%), 10% Direct Referral, 10-Level Income, Fixed Staking Yield, and Achievement Rewards."
            rotate="sm:rotate-2"
          />

          <FAQCard
            title="Which blockchain does Safenex World run on?"
            desc="Safenex World is a BEP-20 and DApp-based decentralized platform fully operating on BNB Chain."
            rotate="sm:-rotate-4"
          />
        </div>
      </div>
    </section>
  );
};

export default JoinMovement;
