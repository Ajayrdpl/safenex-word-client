import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { useState } from "react";
import { MainContent } from "../../constants/mainContent";
import {
  AuthenticatedUserRouters,
  LandingRouters,
} from "../../constants/routes";
import { loginUser } from "../../redux/slices/authSlice";
import { connectWallet, signWalletAuth } from "../../utils/walletSignature";
import { setLoading } from "../../redux/slices/loadingSlice";
import { loginUserApi } from "../../api/auth.api";
import WalletOptionModal from "../../components/Screen/Landing/WalletOptionModal";
import { toast } from "react-toastify";
import { Wallet, ShieldCheck, ArrowRight } from "lucide-react";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showWalletModal, setShowWalletModal] = useState(false);

  const getWalletAddressConnect = async (type) => {
    try {
      dispatch(setLoading(true));
      const walletAddress = await connectWallet(type);
      const signedLogin = await signWalletAuth({ purpose: "login", walletAddress });
      await handleLogin(signedLogin);
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong",
      });
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async (signedLogin) => {
    try {
      dispatch(setLoading(true));
      const response = await loginUserApi(signedLogin);
      if (response?.success) {
        await dispatch(
          loginUser({
            token: response?.token,
            userId: response?.data?._id,
            role: response?.data?.role,
            data: response?.data,
          })
        );
        Swal.fire({
          icon: "success",
          title: "Login Success",
          text: "You have logged in successfully",
          timer: 3000,
        }).then(() => {
          navigate(AuthenticatedUserRouters.DASHBOARD);
        });
      } else {
        toast.error(response?.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong",
        timer: 3000,
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <>
      <WalletOptionModal
        hide={() => setShowWalletModal(false)}
        connectWallet={(wallet) => getWalletAddressConnect(wallet)}
        show={showWalletModal}
      />
      <div
        className="relative overflow-hidden bg-[#050510] text-white pt-24 sm:pt-28 pb-12 min-h-screen flex items-center justify-center p-4 main-bg-image"
        style={{ "--bg-image-url": `url(/bg.webp)` }}
      >
        {/* Ambient Brand Glows (SafePal Violet + Safenex Cyan & Gold) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-cyan-500/15 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-amber-500/10 blur-[130px]" />
        </div>

        <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#0B0A1D]/90 backdrop-blur-2xl border border-violet-500/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(124,58,237,0.22),0_0_30px_rgba(56,189,248,0.12)] text-center space-y-6">
          {/* Top Accent Rim */}
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

          {/* Brand Lockup: Safenex Logo + SafePal Coin */}
          <div className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-gradient-to-r from-violet-950/60 via-[#0F172A]/80 to-cyan-950/50 border border-amber-400/30 shadow-[0_0_25px_rgba(255,184,0,0.12)]">
              <img
                src={MainContent.fullLogo}
                alt={`${MainContent.appName} Logo`}
                className="h-11 sm:h-12 w-auto max-w-[165px] object-contain drop-shadow"
              />
              <div className="h-8 w-px bg-white/15" />
              <img
                src="/safepal-coin.jpeg"
                alt="SafePal Coin"
                className="w-10 h-10 rounded-full object-cover border border-violet-400/60 shadow-[0_0_16px_rgba(139,92,246,0.65)]"
              />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-violet-500/15 text-cyan-300 border border-cyan-400/25">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Decentralized Web3 Access
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-white to-cyan-300 bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-slate-400 text-sm">
              Connect and sign with your registered BEP-20 wallet to access your{" "}
              <span className="text-amber-300 font-medium">{MainContent.appName}</span> account
            </p>
          </div>

          {/* Primary Connect Wallet CTA */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => setShowWalletModal(true)}
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] p-[1px] shadow-[0_10px_30px_-5px_rgba(124,58,237,0.6),0_0_18px_rgba(56,189,248,0.3)] hover:shadow-[0_14px_38px_-4px_rgba(124,58,237,0.75),0_0_24px_rgba(255,184,0,0.35)] transition-all duration-300 active:scale-[0.98] cursor-pointer"
            >
              {/* Animated hover sheen */}
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />

              <span className="relative flex items-center justify-between px-5 py-4 rounded-[15px] bg-gradient-to-r from-[#6D28D9]/90 via-[#1D4ED8]/90 to-[#0284C7]/90 group-hover:from-[#7C3AED] group-hover:via-[#2563EB] group-hover:to-[#0891B2] transition-all duration-300">
                <span className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 border border-white/25 shadow-inner">
                    <Wallet className="w-5 h-5 text-amber-300" />
                  </span>
                  <span className="text-left">
                    <span className="block text-sm sm:text-base font-bold text-white tracking-wide">
                      Connect Wallet
                    </span>
                    <span className="block text-[11px] text-cyan-100/80 font-normal">
                      SafePal • MetaMask • Trust Wallet
                    </span>
                  </span>
                </span>
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 group-hover:translate-x-1 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all duration-300">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </span>
            </button>

            <Link
              to={LandingRouters.USER_REGISTER}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/5 hover:bg-amber-400/15 hover:border-amber-400/60 py-3 px-4 text-sm font-semibold text-amber-300 transition-all duration-300"
            >
              New to {MainContent.appName}? Create Account
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Footer Security Note */}
          <div className="pt-4 border-t border-violet-500/20 flex items-center justify-center gap-2 text-xs text-slate-400">
            <img
              src="/safepal-coin.jpeg"
              alt="SafePal"
              className="w-4 h-4 rounded-full object-cover border border-violet-400/40"
            />
            <span>Powered by BNB Smart Chain (BEP-20) &amp; SafePal Ecosystem</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;