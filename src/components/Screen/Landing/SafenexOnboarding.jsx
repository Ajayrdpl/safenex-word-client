import { Link } from "react-router-dom";
import {
  Wallet,
  Compass,
  Globe,
  Link2,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

const onboardingSteps = [
  {
    step: "01",
    icon: Wallet,
    title: "Open Your Wallet",
    desc: "Open your crypto wallet such as MetaMask, SafePal, Trust Wallet, or any Web3 wallet.",
  },
  {
    step: "02",
    icon: Compass,
    title: "Go to Explore / Discover",
    desc: "Inside your wallet app, open the built-in DApp browser by tapping Explore or Discover.",
  },
  {
    step: "03",
    icon: Globe,
    title: "Visit Safenex Website",
    desc: "Navigate to safenex.world in your wallet browser to access the decentralized platform.",
  },
  {
    step: "04",
    icon: Link2,
    title: "Connect Your Wallet",
    desc: "Click on Wallet Connect and link your BNB Chain (BEP-20) wallet in seconds.",
  },
  {
    step: "05",
    icon: CheckCircle2,
    title: "Complete Registration & Login",
    desc: "Enter your referral code, verify your sponsor, and register or log in effortlessly.",
  },
  {
    step: "06",
    icon: TrendingUp,
    title: "Deposit & Start Trading",
    desc: "Deposit USDT (BEP-20) and activate your trading or staking plan to start earning.",
  },
];

const SafenexOnboarding = () => {
  return (
    <section className="relative bg-black text-white py-16 sm:py-24 overflow-hidden">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-blue-600/10 blur-[140px] rounded-full" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-16">
          <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-amber-300 uppercase mb-4">
            Simple 6-Step Onboarding
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">
            How to{" "}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-blue-400 bg-clip-text text-transparent">
              Register &amp; Login
            </span>
          </h2>
          <p className="mt-4 text-white/65 max-w-2xl mx-auto text-sm sm:text-base">
            Follow these simple steps to connect your Web3 wallet and start your
            journey with Safenex World.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {onboardingSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-[0_20px_60px_rgba(245,158,11,0.12)]"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400/20 to-blue-500/20 border border-white/10 text-amber-300 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-extrabold text-white/15 group-hover:text-amber-400/40 transition-colors">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto text-center rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-bold px-8 py-3 shadow-[0_0_25px_rgba(245,158,11,0.45)] hover:scale-105 transition-all duration-300"
          >
            Register Now
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto text-center rounded-full border border-white/25 px-8 py-3 text-sm font-semibold hover:bg-white/10 transition-all duration-300"
          >
            Connect Wallet
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SafenexOnboarding;
