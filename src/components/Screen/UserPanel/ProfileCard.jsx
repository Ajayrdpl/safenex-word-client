/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  maskWalletAddress,
  shareReferralCode,
} from "../../../utils/additionalFunc";
import { toast } from "react-toastify";
import { MdOutlineShare } from "react-icons/md";
import { TbCopyCheck, TbCopy } from "react-icons/tb";
import { getUserProfile } from "../../../api/user.api";
import { AuthenticatedUserRouters } from "../../../constants/routes";

const ProfileCard = ({ dashboardUser }) => {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state?.isLoggedUser?.data);
  const [profileUser, setProfileUser] = useState(null);
  const [copiedText1, setCopiedText1] = useState(false);
  const [copiedSponsor, setCopiedSponsor] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        const res = await getUserProfile();
        if (isMounted && res?.success && res?.data) {
          setProfileUser(res.data);
        }
      } catch (e) {
        console.error("Failed to load profile user", e);
      }
    };
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const user = profileUser || reduxUser;
  const sponsor = user?.sponsor || dashboardUser?.sponsor;
  const sponsorId =
    sponsor?.id ||
    (typeof sponsor === "string" ? sponsor : null);
  const sponsorUsername = sponsor?.username;
  const isIdActive = Boolean(
    user?.active?.isActive || dashboardUser?.active?.isActive
  );

  const location = window.location.origin;
  const referCode = `${location}/register?referral=${user?.referralLink || user?.id}`;
  const handleCopy = (text, setCopiedState) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedState(true);
        toast.success("Referral link copied!");
        setTimeout(() => setCopiedState(false), 2000);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };

  return (
    <div className="card hero-glass mt-10 border border-glass-border rounded-2xl p-6 flex flex-col items-center h-full">
      <img
        src={
          user?.picture || "https://api.dicebear.com/8.x/lorelei/svg?seed=Lanre"
        }
        alt="User Avatar"
        className="w-24 h-24 rounded-full border-4 border-chamoisee/50 -mt-16 shadow-lg object-cover"
      />
      <div className="mt-3 flex items-center gap-2">
        <h3 className="text-xl font-bold text-hero-primary">{user?.id || "—"}</h3>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            isIdActive
              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
              : "bg-amber-500/15 text-amber-300 border-amber-500/30"
          }`}
        >
          {isIdActive ? "Active ID" : "Inactive ID"}
        </span>
      </div>
      <h3 className="text-xl font-bold text-gold mt-1 mb-1 capitalize">
        {user?.username || "Investor"}
      </h3>
      <p className="text-xs text-hero-secondary mb-3">Your Personal Profile</p>

      {/* Sponsor Details Highlight Card */}
      <div className="w-full bg-space-cadet/50 border border-gold/30 rounded-xl p-3 my-2 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-hero-secondary flex items-center gap-1.5 font-medium">
            <i className="fa-solid fa-id-badge text-gold"></i>
            Sponsor Username:
          </span>
          <span className="font-bold text-hero-primary capitalize">
            {sponsorUsername || (sponsorId ? "Safenex Member" : "Direct Admin")}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-hero-secondary flex items-center gap-1.5 font-medium">
            <i className="fa-solid fa-user-check text-gold"></i>
            Sponsor Code:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-gold tracking-wide">
              {sponsorId || "Root User"}
            </span>
            {sponsorId && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(sponsorId);
                  setCopiedSponsor(true);
                  toast.success("Sponsor ID copied!");
                  setTimeout(() => setCopiedSponsor(false), 2000);
                }}
                className="text-hero-secondary hover:text-gold transition-colors p-0.5 cursor-pointer"
                title="Copy Sponsor ID"
              >
                {copiedSponsor ? (
                  <TbCopyCheck className="w-3.5 h-3.5 text-gold" />
                ) : (
                  <TbCopy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <hr className="w-full border-delft-blue my-3" />

      <div className="w-full space-y-2.5 text-sm">
        <div className="flex justify-between">
          <span className="text-hero-secondary">Username:</span>
          <span className="font-semibold text-hero-primary capitalize">
            {user?.username || "Investor"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-hero-secondary">Wallet Address:</span>
          <span className="font-semibold text-hero-primary">
            {maskWalletAddress(user?.account) || "—"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-hero-secondary">Joined:</span>
          <span className="font-semibold text-hero-primary">
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
          </span>
        </div>
      </div>

      <hr className="w-full border-delft-blue my-4" />

      {/* Referral Link strictly visible only when user's ID is Active */}
      {isIdActive ? (
        <>
          <p className="text-xs text-hero-secondary mb-2 text-center">
            Your Referral Link:
          </p>
          <div className="relative w-full flex gap-2">
            <input
              type="text"
              readOnly
              value={referCode}
              disabled
              className="w-full bg-space-cadet/50 border border-delft-blue rounded-lg py-2 px-3 text-hero-secondary text-xs pointer-events-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleCopy(referCode, setCopiedText1)}
                className={`w-10 h-10 flex items-center justify-center rounded-full bg-space-cadet/50 text-hero-secondary 
                       hover:bg-chamoisee/20 hover:text-chamoisee transition-colors duration-200 
                       border border-delft-blue hover-gold-shadow cursor-pointer`}
              >
                {copiedText1 ? <TbCopyCheck /> : <TbCopy />}
              </button>
              <button
                onClick={() => shareReferralCode(referCode)}
                className={`w-10 h-10 flex items-center justify-center rounded-full bg-space-cadet/50 text-hero-secondary 
                       hover:bg-chamoisee/20 hover:text-chamoisee transition-colors duration-200 
                       border border-delft-blue hover-gold-shadow cursor-pointer`}
              >
                <MdOutlineShare />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="w-full rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-center space-y-2">
          <p className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5">
            <i className="fa-solid fa-lock"></i>
            Referral Code Locked
          </p>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Activate your ID (min $10 investment) to unlock your referral link and invite users.
          </p>
          <button
            type="button"
            onClick={() => navigate(AuthenticatedUserRouters.INVESTMENT_PLANS)}
            className="mt-1 px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
          >
            Activate ID Now
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileCard;
