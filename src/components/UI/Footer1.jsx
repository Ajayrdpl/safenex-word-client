import React from "react";
import { Link } from "react-router-dom";
import bg from "../../assets/Landing/bg.png";
import mobBg from "../../assets/Landing/mobBg.png";
import { FaTelegramPlane, FaYoutube } from "react-icons/fa";
import { IoLogoFacebook } from "react-icons/io5";
import { FaSquareXTwitter } from "react-icons/fa6";
import { ShieldCheck, Globe } from "lucide-react";
import { MainContent } from "../../constants/mainContent";
import { LandingRouters } from "../../constants/routes";

const Footer1 = () => {
  return (
    <div className="relative flex flex-col overflow-hidden bg-[#050510]">
      {/* Top Section */}
      
      
      
      <div className="z-[11] flex w-full justify-between px-4 sm:px-6 py-8 h-full flex-col space-y-10 border-t border-violet-500/20 bg-[#0B0A1D]/60 backdrop-blur-lg lg:min-h-[334px] lg:flex-row lg:space-y-0 lg:px-16 lg:py-16 lg:h-auto">
        {/* Logo + Tagline */}
        <div className="flex flex-col items-center lg:items-start justify-start space-y-4">
          <div className="inline-flex lg:self-start items-center gap-3 px-4 py-2 rounded-2xl bg-gradient-to-r from-violet-950/60 to-cyan-950/40 backdrop-blur-md border border-amber-400/25 shadow-[0_0_20px_rgba(124,58,237,0.18)]">
            <img src={MainContent.appLogo} className="h-12 sm:h-14 md:h-16 w-auto max-w-[180px] sm:max-w-[200px] object-contain drop-shadow" alt={`${MainContent.appName} Logo`} />
            <img src="/safepal-coin.jpeg" alt="SafePal Coin" className="w-10 h-10 rounded-full object-cover border border-violet-400/50 shadow-[0_0_12px_rgba(139,92,246,0.5)]" />
          </div>
          <span className="text-sm leading-relaxed text-secondary text-center lg:text-left font-light max-w-[260px] lg:text-base">
            USDT-based decentralized investment &amp; trading ecosystem built on BNB Chain (BEP-20).
          </span>
        </div>

        {/* Platform Info + Quick Links */}
        <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-16 lg:space-y-0">
          {/* Platform Specs */}
          <div className="flex flex-col space-y-4">
            <span className="text-cyan-400 leading-relaxed font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Platform Overview
            </span>
            <div className="flex flex-col space-y-3 text-secondary">
              {[
                { label: "Network", value: "BNB Chain (BEP-20)" },
                { label: "Base Currency", value: "USDT (BEP-20)" },
                { label: "Native Token", value: "SFNX ($1)" },
                { label: "Liquidity Supply", value: "1 Billion" },
                { label: "Origin", value: "Germany" },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between space-x-6">
                  <span className="text-sm text-secondary leading-relaxed">
                    {item.label}
                  </span>
                  <span className="text-sm text-cyan-400 font-mono">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col space-y-4">
            <span className="text-cyan-400 leading-relaxed font-semibold flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" />
              Safenex Ecosystem
            </span>
            <div className="flex flex-col space-y-3">
              <Link
                to={LandingRouters.USER_REGISTER}
                className="text-sm text-secondary custom-transition hover:text-cyan-300"
              >
                Create Account
              </Link>
              <Link
                to={LandingRouters.USER_LOGIN}
                className="text-sm text-secondary custom-transition hover:text-cyan-300"
              >
                Wallet Login
              </Link>
              <a
                href="https://safenex.world"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-secondary custom-transition hover:text-cyan-300"
              >
                safenex.world
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="z-[1] flex w-full items-center lg:items-center flex-col space-y-4 px-4 sm:px-6 py-6 bg-[#070614] backdrop-blur-lg border-t border-violet-500/20 lg:flex-row lg:justify-between lg:py-6 lg:px-16 lg:space-y-0 text-center lg:text-left">
        <div className="flex flex-col space-y-2">
          <span className="text-sm font-light leading-relaxed text-secondary lg:text-base">
            © {new Date().getFullYear()} {MainContent.appName}. All Rights Reserved
          </span>
          <span className="text-sm text-blue-400 leading-relaxed hover:text-purple-400 transition-colors cursor-pointer">
            Disclaimer
          </span>
        </div>

        {/* Social Icons */}
        <div className="flex items-center space-x-6">
          {/* Telegram */}
          <a
            // href="https://t.me/Zepotodefi"
            target="_blank"
            rel="noopener noreferrer"
            className="custom-transition hover:scale-110 hover:text-purple-400 text-blue-400"
          >
            <FaTelegramPlane size={24} />
          </a>
          {/* Youtube */}
          <a
            // href="https://youtube.com/@zop-r4w7j?si=gvg9OyvjIoFdstOX"
            target="_blank"
            rel="noopener noreferrer"
            className="custom-transition hover:scale-110 hover:text-purple-400 text-blue-400"
          >
            <FaYoutube size={24} />
          </a>
          {/* Facebook */}
          <a
            // href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="custom-transition hover:scale-110 hover:text-purple-400 text-blue-400"
          >
            <IoLogoFacebook size={24} />
          </a>
          {/* Twitter */}
          <a
            // href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="custom-transition hover:scale-110 hover:text-purple-400 text-blue-400"
          >
            <FaSquareXTwitter size={24} />
          </a>
        </div>
      </div>

      {/* Background Images */}
      <img
        className="absolute z-[0] bottom-0 h-[200px] left-[-10px] w-full flex lg:hidden opacity-20"
        src={mobBg}
        alt="footer mobile background"
      />
      <img
        className="absolute w-full z-[0] hidden lg:flex opacity-20"
        src={bg}
        alt="footer background"
      />
    </div>
  );
};

export default Footer1;