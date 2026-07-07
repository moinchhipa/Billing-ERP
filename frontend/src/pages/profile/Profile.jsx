import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

import apiFetch from "../../api/api";
import MainLayout from "../../components/layout/MainLayout";

import Sidebar from "./Sidebar";
import OrgProfile from "./OrgProfile";
import OrgAddress from "./OrgAddress";
import BillingSetting from "./BillingSetting";
import TaxSetting from "./TaxSetting";
import AuditLogs from "../user/AuditLogs";

export default function DashboardShell() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("orgProfile");

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", {
        method: "PUT",
      });
    } catch (err) {
      console.error("Logout failed:", err);
    }

    navigate("/");
  };

  const pages = {
    orgProfile: <OrgProfile />,
    orgAddress: <OrgAddress />,
    billSetting: <BillingSetting />,
    taxsetting: <TaxSetting />,
    advanced: <AuditLogs />,
  };

  return (
    <MainLayout>
      <div className="flex gap-10 p-4 bg-[var(--background)] font-['DM_Sans',system-ui,sans-serif]">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handleLogout={handleLogout}
        />

        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-10 shadow-sm"
            >
              {activeTab !== "advanced" && (
                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                      Organization Settings
                    </h1>
                    <p className="text-[var(--text-muted)] text-sm">
                      Manage your organization details and business information
                    </p>
                  </div>
                </div>
              )}
              {pages[activeTab]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MainLayout>
  );
}
