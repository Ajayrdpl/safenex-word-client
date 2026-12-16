import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { connectWallet, signWalletAuth } from "../../utils/walletSignature";
import {
  validateWalletAddress,
} from "../../utils/inputValidator";
import WalletOptionModal from "../../components/Screen/Landing/WalletOptionModal";
import { createUserApi, getSponsorByReferralApi } from "../../api/auth.api";
import { loginUser } from "../../redux/slices/authSlice";
import { setLoading } from "../../redux/slices/loadingSlice";
import {
  AuthenticatedUserRouters,
  LandingRouters,
} from "../../constants/routes";
import { MainContent } from "../../constants/mainContent";
import { User, Wallet, UserPlus } from "lucide-react";

const REFERRAL_KEY = "referralLink";

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { search } = useLocation();
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorActive, setSponsorActive] = useState(false);
  const [sponsorError, setSponsorError] = useState("");

  const [formData, setFormData] = useState({
    referral: "",
    username: "",
    walletAddress: "",
  });

  // The referral comes only from the link. It is remembered for this tab,
  // so going to another page and back does not lose it.
  useEffect(() => {
    const urlParams = new URLSearchParams(search);
    const fromLink = (urlParams.get("referral") || urlParams.get("referralCode") || "").trim();
    if (fromLink) sessionStorage.setItem(REFERRAL_KEY, fromLink);
    const referral = fromLink || sessionStorage.getItem(REFERRAL_KEY) || "";
    setFormData((prev) => ({ ...prev, referral }));

    if (!referral) {
      setSponsorName("");
      setSponsorActive(false);
      setSponsorError("A referral link is required. Please open the link shared by your sponsor.");
      return undefined;
    }

    let ignore = false;
    getSponsorByReferralApi(referral).then((res) => {
      if (ignore) return;
      const valid = Boolean(res?.success);
      setSponsorName(valid ? res.data?.username || "" : "");
      setSponsorActive(valid);
      setSponsorError(
        valid ? "" : res?.response?.data?.message || "This referral link is not valid or not active."
      );
    });
    return () => {
      ignore = true;
    };
  }, [search]);

  const [errors, setErrors] = useState({});

  const handleChange = (e, field) => {
    const { value } = e.target;
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleNavigate = () => {
    navigate(AuthenticatedUserRouters.DASHBOARD);
  };

  const validate = () => {
    const validationErrors = {};
    let isValid = true;

    const walletAddressError =
      validateWalletAddress(formData.walletAddress) || "";

    if (walletAddressError) {
      validationErrors.walletAddress = walletAddressError;
      isValid = false;
    }

    if (!formData.referral || !sponsorActive) {
      validationErrors.referral = sponsorError || "An active sponsor is required.";
      isValid = false;
    }

    if (formData.username && formData.username.trim().length > 0 && formData.username.trim().length < 3) {
      validationErrors.username = "Username must be at least 3 characters long";
      isValid = false;
    }

    setErrors(validationErrors);

    return isValid;
  };

  const handleRegisterClick = async () => {
    try {
      dispatch(setLoading(true));
      const signed = await signWalletAuth({
        purpose: "register",
        walletAddress: formData.walletAddress,
        referral: formData.referral,
      });
      const response = await createUserApi({
        ...signed,
        referral: formData.referral,
        username: formData.username.trim(),
      });

      if (response?.success) {
        sessionStorage.removeItem(REFERRAL_KEY);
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
          title: "Registration Success",
          text: "You have registered successfully",
          timer: 3000,
        }).then(() => {
          handleNavigate();
        });
      } else {
        toast.error(
          response?.message || "Something went wrong"
        );
      }
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong",
      });
    } finally {
      dispatch(setLoading(false));
    }
  };
  const handleSubmit = () => {
    if (validate()) {
      handleRegisterClick();
    } else {
      toast.error(sponsorError || "Please fill the required fields.");
    }
  };
  const getWalletAddressConnect = async (type) => {
    try {
      dispatch(setLoading(true));
      const walletAddress = await connectWallet(type);
      setFormData((prev) => ({ ...prev, walletAddress }));
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Wallet Connect Failed",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong",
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
        className="relative overflow-hidden bg-[#050510] text-ecru pt-24 sm:pt-28 pb-12 min-h-screen flex items-center justify-center p-4 main-bg-image"
        style={{ "--bg-image-url": `url(/bg.webp)` }}
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 right-1/4 w-80 h-80 rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-cyan-500/15 blur-[120px]" />
        </div>
        <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#0B0A1D]/90 backdrop-blur-2xl border border-violet-500/30 p-5 sm:p-8 shadow-[0_0_60px_rgba(124,58,237,0.22)]">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex justify-center mb-4 sm:mb-6">
              <div className="inline-flex items-center gap-3 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-violet-950/60 via-[#0F172A]/80 to-cyan-950/50 border border-amber-400/30 shadow-[0_0_25px_rgba(255,184,0,0.12)]">
                <img
                  src={MainContent.fullLogo}
                  className="h-11 sm:h-14 w-auto max-w-[175px] sm:max-w-[215px] object-contain cursor-pointer z-10 drop-shadow"
                  alt={`${MainContent.appName} Logo`}
                />
                <div className="h-8 w-px bg-white/15" />
                <img
                  src="/safepal-coin.jpeg"
                  alt="SafePal Coin"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border border-violet-400/60 shadow-[0_0_16px_rgba(139,92,246,0.65)]"
                />
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-amber-300 via-white to-cyan-300 bg-clip-text text-transparent mb-2">
              Create Your Account
            </h1>
            <p className="text-slate-400 text-sm sm:text-base">
              Join the {MainContent.appName} community and start your investment journey
            </p>
          </div>

          {/* Registration Form */}
          <div className="space-y-6">
            {/* Sponsor, taken from the referral link */}
            <div className="space-y-2">
              <label className="text-sm text-beaver mb-2 block flex items-center gap-2">
                <User className="w-4 h-4" />
                Sponsor (from referral link) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Open your sponsor's referral link"
                readOnly
                className="w-full input-field bg-space-cadet/80 cursor-not-allowed text-ecru"
                value={sponsorName}
              />
              {sponsorError && (
                <p className="text-red-400 text-xs mt-1">{sponsorError}</p>
              )}
            </div>

            {/* Username / Name */}
            <div className="space-y-2">
              <label className="text-sm text-beaver mb-2 block flex items-center gap-2">
                <User className="w-4 h-4" />
                Your Username / Name
              </label>
              <input
                type="text"
                placeholder="Enter your username or full name"
                className="w-full input-field focus:border-chamoisee focus:ring-2 focus:ring-chamoisee/20"
                value={formData.username}
                onChange={(e) => handleChange(e, "username")}
              />
              {errors.username && (
                <p className="text-red-400 text-xs mt-1">{errors.username}</p>
              )}
            </div>

            {/* Wallet Address */}
            <div className="space-y-2">
              <label className="text-sm text-beaver mb-2 block flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Your Wallet Address
              </label>
              <div className="flex flex-col sm:flex-row gap-2 sm:relative">
                <input
                  type="text"
                  placeholder="Connect your wallet to fill this"
                  readOnly
                  className="w-full input-field bg-space-cadet/80 cursor-not-allowed text-beaver text-xs sm:text-sm sm:pr-36"
                  value={formData.walletAddress}
                />
                <button
                  type="button"
                  onClick={() => setShowWalletModal(true)}
                  className="w-full sm:w-auto sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2 bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#06B6D4] text-white font-semibold rounded-xl border border-cyan-300/40 shadow-[0_0_16px_rgba(124,58,237,0.45)] hover:brightness-110 py-2.5 sm:py-2 px-4 text-sm cursor-pointer transition-all duration-200"
                >
                  Connect Wallet
                </button>
              </div>
              {errors.walletAddress && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.walletAddress}
                </p>
              )}
            </div>

            {/* Create Account Button */}
            <div>
              <button
                className="w-full btn-primary flex items-center justify-center gap-3 py-4 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={!sponsorActive}
              >
                <UserPlus className="w-5 h-5" />
                Create Account
              </button>
            </div>
          </div>


          {/* Login Link */}
          <div className="mt-8 pt-6 border-t border-violet-500/25 text-center">
            <p className="text-slate-400">
              Already have an account?{" "}
              <Link
                to={LandingRouters.USER_LOGIN}
                className="font-semibold text-cyan-400 hover:text-amber-300 transition-colors duration-200"
              >
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterPage;