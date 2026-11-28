/* eslint-disable react/prop-types */
import { NavLink as RouterNavLink, useNavigate } from "react-router-dom";
import { useEffect } from "react";
// import {fetchUserInfo} from "../../../redux/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  AuthenticatedAdminRouters,
  AuthenticatedUserRouters,
  LandingRouters,
} from "../../../constants/routes";
import { MainContent } from "../../../constants/mainContent";
import { useState } from "react";
import { Sparkles } from "lucide-react";

const NavLink = ({ to, icon, text, hasNotification = false, onClose }) => {
  return (
    <RouterNavLink
      to={to}
      end={to === AuthenticatedUserRouters.DASHBOARD}
      // end={true}
      onClick={onClose}
      className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3 rounded-lg relative
                transition-all duration-200 ease-in-out pointer text-sm
                ${isActive
          ? "text-light font-semibold bg-primary-green/20 border border-accent"
          : "text-muted hover:text-light hover:bg-primary-green/10"
        }
            `}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary-green rounded-r-full shadow shadow-primary-green/50"></span>
          )}

          <i className={`${icon} w-5 text-center transition-colors`}></i>
          <span>{text}</span>

          {hasNotification && (
            <span className="ml-auto bg-red-500 text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
              1
            </span>
          )}
        </>
      )}
    </RouterNavLink>
  );
};

const SidebarDropdown = ({
  icon,
  text,
  children,
  id,
  openDropdown,
  setOpenDropdown,
}) => {
  const isOpen = openDropdown === id;

  const toggleDropdown = () => {
    setOpenDropdown(isOpen ? null : id); // toggle
  };

  return (
    <div className="w-full">
      <button
        onClick={toggleDropdown}
        className={`
          flex items-center justify-between w-full px-4 py-3 rounded-lg text-sm text-nowrap
          text-left text-muted hover:text-light hover:bg-primary-green/10
          transition-all cursor-pointer border border-transparent hover:border-accent/30
        `}
      >
        <span className="flex items-center gap-4">
          <i className={`${icon} w-5 text-center`}></i>
          {text}
        </span>
        <i
          className={`fa-solid fa-chevron-${isOpen ? "up" : "down"} text-xs`}
        ></i>
      </button>
      <div
        className={`pl-4 mt-2 space-y-1 transition-all duration-300 ease-in-out ${isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0 overflow-hidden"
          }`}
      >
        {children}
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [openDropdown, setOpenDropdown] = useState(null);
  // useEffect(() => {
  //   dispatch(fetchUserInfo());
  // }, [dispatch]);
  const role = useSelector((state) => state?.isLoggedUser?.role);
  // const role = "ADMIN";
  const handleNavigate = (link) => {
    if (role === "ADMIN") {
      navigate(AuthenticatedAdminRouters.ADMIN_DASHBOARD);
    } else if (role === "USER") {
      navigate(AuthenticatedUserRouters.DASHBOARD);
    }
  };
  return (
    <aside
      className={`
                fixed inset-y-0 left-0 z-30 w-64 p-4 flex flex-col
                transform transition-transform duration-300 ease-in-out 
                bg-sidebar border-r border-dark
                ${isOpen ? "translate-x-0" : "-translate-x-full"}
                lg:relative lg:translate-x-0
            `}
    >
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-green-gradient"></div>
      {/* <div className="absolute top-4 right-4 opacity-20">
        <Sparkles className="w-8 h-8 text-ecru" />
      </div> */}

      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-dark relative">
        <div
          onClick={() => {
            handleNavigate();
            onClose();
          }}
          className="flex flex-col items-center justify-center py-3.5 px-3 rounded-2xl bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-950/95 border border-amber-500/25 cursor-pointer group hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 w-full"
        >
          <img
            src={MainContent.shortLogo}
            alt={`${MainContent.appName} Logo`}
            className="h-11 w-auto max-w-full object-contain drop-shadow-[0_2px_12px_rgba(255,184,0,0.18)] group-hover:scale-105 transition-transform duration-300"
          />
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-semibold text-amber-400 tracking-widest uppercase">
              Official Platform
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden absolute top-2 right-2 text-light hover:text-accent text-2xl transition-colors duration-200 p-1.5 hover:bg-white/5 rounded-lg"
        >
          ×
        </button>
      </div>

      <nav className="flex-grow space-y-2 overflow-y-auto">
        {role === "USER" && (
          <>
            <NavLink
              to={AuthenticatedUserRouters.DASHBOARD}
              icon="fa-solid fa-table-columns"
              text="Dashboard"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <SidebarDropdown
              id="my-team"
              icon="fa-solid fa-users"
              text="My Teams"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.MY_REFERRALS}
                icon="fa-solid fa-people-group"
                text="My Direct"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.MY_TEAM}
                icon="fa-solid fa-users"
                text="My Downline"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.MY_TEAM_DIVISION}
                icon="fa-solid fa-sitemap"
                text="My Team"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>
            <NavLink
              to={AuthenticatedUserRouters.AI_TRADE}
              icon="fa-solid fa-robot"
              text="AI Trade"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            {/* <SidebarDropdown
              id="manage-investment"
              icon="fa-solid fa-sack-dollar"
              text="Manage Invest"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.INVEST}
                icon="fa-solid fa-piggy-bank"
                text="Investment"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.REINVEST}
                icon="fa-solid fa-arrows-rotate"
                text="Reinvestment"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.INVESTMENT_HISTORY}
                icon="fa-solid fa-clock-rotate-left"
                text="Investment History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown> */}

            <SidebarDropdown
              id="manage-plans"
              icon="fa-solid fa-layer-group"
              text="Investment Plans"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.INVESTMENT_PLANS}
                icon="fa-solid fa-chart-line"
                text="Trading Plans"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.STAKING_PLANS}
                icon="fa-solid fa-lock"
                text="Staking Plans"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.PLAN_HISTORY}
                icon="fa-solid fa-history"
                text="Plan History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
            </SidebarDropdown>
            {/* <SidebarDropdown
              id="manage-roi"
              icon="fa-solid fa-robot"
              text="Manage ROI"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.ROI_HISTORY}
                icon="fa-solid fa-hand-holding-dollar"
                text="ROI History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.GENERATION_ROI_HISTORY}
                icon="fa-solid fa-hand-holding-dollar"
                text="Generation ROI"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown> */}
            {/* <NavLink
              to={AuthenticatedUserRouters.MY_EARNING}
              icon="fa-solid fa-wallet"
              text="My Earnings"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            /> */}
            {/* <SidebarDropdown
              id="manage-deposit"
              icon="fa-solid fa-money-bill-transfer"
              text="Manage Deposit"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.REQUEST_DEPOSIT}
                icon="fa-solid fa-wallet"
                text="Request Deposit"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.DEPOSIT_WALLET_HISTORY}
                icon="fa-solid fa-wallet"
                text="Deposit History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.DEPOSIT_CARD}
                icon="fa-solid fa-credit-card"
                text="Deposit Card"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown> */}
            <NavLink
              to={AuthenticatedUserRouters.INVESTMENT_REPORT}
              icon="fa-solid fa-money-bill-transfer"
              text="Investment Report"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />

            {/* <SidebarDropdown
              id="manage-Fund-transfer"
              icon="fa-solid fa-money-bill-transfer"
              text="Fund Transfer"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.USER_FUND_TRANSFER}
                icon="fa-solid fa-circle-plus"
                text="User Fund Transfer"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.USER_FUND_TRANSFER_HISTORY}
                icon="fa-solid fa-money-bill-transfer"
                text="Fund Transfer History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown> */}
            <SidebarDropdown
              id="manage-withdrawal"
              icon="fa-solid fa-money-bill-transfer"
              text="Manage Withdraw"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.WITHDRAW}
                icon="fa-solid fa-arrow-right-from-bracket"
                text="Withdraw"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.WITHDRAWAL_HISTORY}
                icon="fa-solid fa-money-bill-transfer"
                text="Withdrawal History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>

            <NavLink
              to={AuthenticatedUserRouters.AWARD_REWARDS}
              icon="fa-solid fa-award"
              text="Award & Rewards"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <SidebarDropdown
              id="income-history"
              icon="fa-solid fa-hand-holding-dollar"
              text="Income History"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.INCOME_HISTORY}
                icon="fa-solid fa-dollar-sign"
                text="All Income History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.TRADING_INCOME_HISTORY}
                icon="fa-solid fa-chart-line"
                text="Trading Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.STAKING_INCOME_HISTORY}
                icon="fa-solid fa-coins"
                text="Staking Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.REFERRAL_INCOME_HISTORY}
                icon="fa-solid fa-users"
                text="Direct Referral Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.LEVEL_INCOME_HISTORY}
                icon="fa-solid fa-layer-group"
                text="Level Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.FIXED_STAKING_YIELD}
                icon="fa-solid fa-lock"
                text="Fixed Staking Yield"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.STAKING_HISTORY}
                icon="fa-solid fa-coins"
                text="Staking History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.AWARD_REWARD_HISTORY}
                icon="fa-solid fa-award"
                text="Award Reward Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.ROYALTY_CLUB_INCOME}
                icon="fa-solid fa-crown"
                text="Royalty Club Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>
            <SidebarDropdown
              id="manage-support"
              icon="fa-solid fa-headset"
              text="Manage Support"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.RAISE_TICKET}
                icon="fa-solid fa-circle-plus"
                text="Raise Ticket"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.RAISE_TICKET_HISTORY}
                icon="fa-solid fa-circle-info"
                text="Raise Ticket History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>
            {/* <SidebarDropdown
              id="dollar-bank"
              icon="fa-solid fa-building-columns"
              text="Dollar Bank"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedUserRouters.DOLLAR_BANK}
                icon="fa-solid fa-building-columns"
                text="Dollar Bank"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.DOLLAR_BANK_INVESTMENTS}
                icon="fa-solid fa-list"
                text="My Investments"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
            </SidebarDropdown> */}
            <NavLink
              to={AuthenticatedUserRouters.PROFILE}
              icon="fa-solid fa-user"
              text="Profile"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
          </>
        )}

        {role === "ADMIN" && (
          <>
            <NavLink
              to={AuthenticatedAdminRouters.ADMIN_DASHBOARD}
              icon="fa-solid fa-table-columns"
              text="Dashboard"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <NavLink
              to={AuthenticatedAdminRouters.ALL_USERS}
              icon="fa-solid fa-users"
              text="User Management"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            {/* <NavLink
              to={AuthenticatedAdminRouters.MANAGE_PACKAGES}
              icon="fa-solid fa-trophy"
              text="Manage Packages"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            /> */}
            <NavLink
              to={AuthenticatedAdminRouters.MANAGE_PLANS}
              icon="fa-solid fa-layer-group"
              text="Manage Plans"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <NavLink
              to={AuthenticatedAdminRouters.MANAGE_STAKING_PLANS}
              icon="fa-solid fa-lock"
              text="Manage Staking Plans"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <NavLink
              to={AuthenticatedAdminRouters.TOTAL_TRANSACTIONS}
              icon="fa-solid fa-money-bill-transfer"
              text="Transactions"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
            <SidebarDropdown
              id="manage-withdrawal"
              icon="fa-solid fa-money-bill-transfer"
              text="Manage Withdraw"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              {/* <NavLink
                to={AuthenticatedAdminRouters.WITHDRAWAL_REQUEST}
                icon="fa-solid fa-money-bill-transfer"
                text="Withdrawal Request"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              /> */}
              <NavLink
                to={AuthenticatedAdminRouters.APPROVED_WITHDRAWAL_REQUEST}
                icon="fa-solid fa-money-bill-transfer"
                text="Withdrawal History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              {/* <NavLink
                to={AuthenticatedAdminRouters.REJECTED_WITHDRAWAL_REQUEST}
                icon="fa-solid fa-money-bill-transfer"
                text="Rejected Withdrawal"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              /> */}
            </SidebarDropdown>

            <SidebarDropdown
              id="income-history"
              icon="fa-solid fa-hand-holding-dollar"
              text="Income History"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.INCOME_HISTORY}
                icon="fa-solid fa-dollar-sign"
                text="All Income History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.TRADING_INCOME_HISTORY}
                icon="fa-solid fa-chart-line"
                text="Trading Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.STAKING_INCOME_HISTORY}
                icon="fa-solid fa-coins"
                text="Staking Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.REFERRAL_INCOME_HISTORY}
                icon="fa-solid fa-users"
                text="Direct Referral Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.LEVEL_INCOME_HISTORY}
                icon="fa-solid fa-layer-group"
                text="Level Income"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.FIXED_STAKING_YIELD}
                icon="fa-solid fa-lock"
                text="Fixed Staking Yield"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedUserRouters.STAKING_HISTORY}
                icon="fa-solid fa-coins"
                text="Staking History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.ACHIEVEMENT_REWARDS}
                icon="fa-solid fa-trophy"
                text="Achievement Rewards"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>

            <SidebarDropdown
              id="manage-funds"
              icon="fa-solid fa-hand-holding-dollar"
              text="Manage Funds"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.ADD_FUND}
                icon="fa-solid fa-dollar-sign"
                text="Add Fund To User"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.ADD_FUND_HISTORY}
                icon="fa-solid fa-chart-line"
                text="Add Fund History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />

            </SidebarDropdown>

            <SidebarDropdown
              id="award-rewards"
              icon="fa-solid fa-award"
              text="Award & Rewards"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.MANAGE_REWARD_TIERS}
                icon="fa-solid fa-layer-group"
                text="Manage Tiers"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
              {/* <NavLink
                to={AuthenticatedAdminRouters.AWARD_REWARD_MANAGEMENT}
                icon="fa-solid fa-trophy"
                text="Award Management"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              /> */}
              <NavLink
                to={AuthenticatedAdminRouters.AWARD_REWARD_HISTORY}
                icon="fa-solid fa-history"
                text="Award History"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
            </SidebarDropdown>

            {/* <SidebarDropdown
              id="global-achievers"
              icon="fa-solid fa-money-bill-transfer"
              text="Global Achievers"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.MANAGE_GLOBAL_ACHIEVERS_CLUB}
                icon="fa-solid fa-sack-dollar"
                text="Achievers Club"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.GLOBAL_ACHIEVERS}
                icon="fa-solid fa-trophy"
                text="Achievers history"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown> */}
            <SidebarDropdown
              id="manage-support"
              icon="fa-solid fa-headset"
              text="Support"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.PENDING_TICKETS}
                icon="fa-solid fa-circle-info"
                text="Pending Tickets"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.CLOSED_TICKETS}
                icon="fa-solid fa-circle-info"
                text="Closed Tickets"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null); // close all dropdowns on link click
                }}
              />
            </SidebarDropdown>
            {/* <SidebarDropdown
              id="dollar-bank"
              icon="fa-solid fa-building-columns"
              text="Dollar Bank"
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
            >
              <NavLink
                to={AuthenticatedAdminRouters.DOLLAR_BANK}
                icon="fa-solid fa-building-columns"
                text="Dollar Bank Summary"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
              <NavLink
                to={AuthenticatedAdminRouters.DOLLAR_BANK_WITHDRAWAL_REQUESTS}
                icon="fa-solid fa-money-bill-transfer"
                text="Withdrawal Requests"
                onClose={() => {
                  onClose();
                  setOpenDropdown(null);
                }}
              />
            </SidebarDropdown> */}
            <NavLink
              to={AuthenticatedAdminRouters.CHANGE_PASSWORD}
              icon="fa-solid fa-lock"
              text="Change Password"
              onClose={() => {
                onClose();
                setOpenDropdown(null); // close all dropdowns on link click
              }}
            />
          </>
        )}
        {/* <NavLink
          to={AuthenticatedUserRouters.MARKET}
          icon="fa-solid fa-chart-line"
          text="Market Chart"
        /> */}
      </nav>

      {/* Bottom Telegram Community Section */}
      <div className="pt-3 mt-auto border-t border-dark">
        <a
          href="https://t.me/safepalalt"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex items-center justify-between w-full p-2.5 rounded-xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-sky-950/40 border border-sky-500/25 hover:border-sky-400/60 hover:shadow-lg hover:shadow-sky-500/15 transition-all duration-300 overflow-hidden"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#29b6f6] to-[#0288d1] flex items-center justify-center text-white shadow-md shadow-sky-500/25 group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
              <i className="fa-brands fa-telegram text-xl"></i>
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-white tracking-wide">Telegram</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <p className="text-[11px] text-slate-400 group-hover:text-sky-300 transition-colors truncate">
                Join Community
              </p>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-white/[0.04] flex items-center justify-center text-slate-400 group-hover:text-white group-hover:bg-sky-500/20 transition-all flex-shrink-0 mr-0.5">
            <i className="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>
          </div>
        </a>
      </div>
    </aside >
  );
};

export default Sidebar;