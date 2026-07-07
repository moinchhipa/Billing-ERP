import React, { useState } from "react";
import {
  LayoutDashboard,
  Network,
  ShieldCheck,
  Activity,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Building2,
  History,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Sidebar = ({ activeTab, setActiveTab, handleLogout }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const NAV_ITEMS = [
    {
      id: "orgProfile",
      label: "Org Profile",
      icon: LayoutDashboard,
      desc: "Core details",
    },
    {
      id: "orgAddress",
      label: "Org Address",
      icon: Network,
      desc: "Location info",
    },
    {
      id: "billSetting",
      label: "Billing Settings",
      icon: ShieldCheck,
      desc: "Payment config",
    },
    {
      id: "taxsetting",
      label: "Tax & Registration",
      icon: Activity,
      desc: "GST, PAN, MSME",
    },
    {
      id: "advanced",
      label: "Advanced",
      icon: History,
      desc: "Audit logs",
    },
  ];
 return (
    <motion.aside
      layout
      animate={{ width: isExpanded ? 268 : 80 }}
      transition={{ type: "spring", stiffness: 240, damping: 38 }}
      className="relative flex-shrink-0 h-[calc(100vh-32px)] flex flex-col justify-between py-5 px-3 rounded-lg border border-white/[0.04] bg-[var(--primary)] shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-4 top-13 z-20 w-6 h-12 rounded-full bg-[var(--surface)] flex items-center justify-center text-[var(--primary)] border-3 border-[var(--primary-hover)] transition-transform active:scale-95"
      >
        <ChevronRight
          size={16}
          className={`transition-transform duration-300 ${isExpanded ? "rotate-180" : "rotate-0"}`}
        />
      </button>

      {/* Top Section */}
      <div className="relative z-10">
        <div className={`flex items-center gap-3 pb-6 ${isExpanded ? "justify-start px-2" : "justify-center gap-0 ml-4 px-0"}`}>
          <div className="w-[44px] h-[44px] rounded-[14px] bg-gradient-to-br from-[var(--primary-hover)] to-[var(--primary)] flex items-center justify-center flex-shrink-0">
            <Building2 size={22} className="text-white" />
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isExpanded ? 1 : 0 }}
            className="overflow-hidden whitespace-nowrap"
          >
            <p className="m-0 text-[15px] font-bold text-white tracking-wide">Enterprise</p>
            <p className="m-0 text-[11px] text-[var(--primary-light)]">Settings Panel</p>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-3 mt-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative w-full h-[52px] flex items-center px-3 group cursor-pointer"
              >
                {/* Active Tab Background Slide */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white/[0.08] border border-white/[0.08] rounded-2xl shadow-[0_8px_25px_rgba(0,0,0,0.15)]"
                    transition={{ type: "spring", stiffness: 230, damping: 20 }}
                  />
                )}

                <div
                  className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-white/20 `}
                >
                  <Icon size={18} className={isActive ? "text-[var(--primary-light)]" : "text-white/60"} />
                </div>

                <motion.div
                  animate={{ opacity: isExpanded ? 1 : 0, width: isExpanded ? "auto" : 0 }}
                  className="ml-3 text-left overflow-hidden whitespace-nowrap"
                >
                  <p className={`m-0 text-[13px] leading-tight ${isActive ? "font-semibold text-white" : "font-medium text-white/80"}`}>
                    {item.label}
                  </p>
                  <p className={`m-0 text-[10px] ${isActive ? "text-[var(--primary-light)]" : "text-white/50"}`}>
                    {item.desc}
                  </p>
                </motion.div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="relative z-10 border-t border-white/[0.06] pt-4 flex flex-col gap-2">
        <button className={`w-full h-11 rounded-xl flex items-center transition-all text-[var(--primary-light)] hover:bg-white/[0.05] hover:text-white ${isExpanded ? "px-3 gap-3" : "justify-center"}`}>
          <HelpCircle size={18} />
          {isExpanded && <span className="text-[13px] font-medium whitespace-nowrap">Help Center</span>}
        </button>

        <button
          onClick={handleLogout}
          className={`w-full h-11 rounded-xl flex items-center transition-all text-[var(--danger)] hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]/80 ${isExpanded ? "px-3 gap-3" : "justify-center"}`}
        >
          <LogOut size={18} />
          {isExpanded && <span className="text-[13px] font-medium whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
