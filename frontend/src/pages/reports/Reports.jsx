import { useState } from "react";
import { FileText, ShieldCheck } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import ReportsSidebar from "./components/ReportsSidebar";
import SalesSummary from "./components/SalesSummary";
import Gstr1 from "./components/Gstr1";
import TaxSummary from "./components/TaxSummary";
import InvoiceStatus from "./components/InvoiceStatus";
import ProductSales from "./components/ProductSales";
import Inventory from "./components/Inventory";
import InventoryMovement from "./components/InventoryMovement";
import HsnSummary from "./components/HsnSummary";

const Reports = () => {
  const [activeReportId, setActiveReportId] = useState("sales-summary");

  return (
    <MainLayout>
      <div className="w-full mb-24 mt-4 font-['DM_Sans',sans-serif] px-4 md:px-8">
        <div className="max-w-[1240px] mx-auto space-y-6">

          {/* Header Banner */}
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-[var(--primary)] px-8 py-8 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/[0.04]" />
              <div className="absolute right-[80px] top-6 w-[70px] h-[70px] rounded-full bg-white/[0.03]" />

              <div className="relative flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.08] flex items-center justify-center shrink-0 text-[var(--primary-light)]">
                    <FileText size={22} />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-white leading-tight">
                      Business Reports
                    </h1>
                    <p className="text-xs text-[var(--primary-light)] mt-1 flex items-center gap-1.5">
                      <ShieldCheck size={12} />
                      Compliance ledger summaries and sales metrics
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="bg-white/[0.08] text-[var(--primary-light)] text-xs px-3.5 py-1.5 rounded-xl border border-white/[0.1] font-mono">
                    Financial Year: 2026 - 27
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Sidebar list of Report Categories */}
            <div className="lg:col-span-4">
              <ReportsSidebar 
                activeReportId={activeReportId} 
                setActiveReportId={setActiveReportId} 
              />
            </div>

            {/* Central Preview Dashboard */}
            <div className="lg:col-span-8">
              {activeReportId === "sales-summary" && <SalesSummary />}
              {activeReportId === "gstr1" && <Gstr1 />}
              {activeReportId === "tax-summary" && <TaxSummary />}
              {activeReportId === "hsn-summary" && <HsnSummary />}
              {activeReportId === "invoice-status" && <InvoiceStatus />}
              {activeReportId === "product-sales" && <ProductSales />}
              {activeReportId === "inventory" && <Inventory />}
              {activeReportId === "inventory-movement" && <InventoryMovement />}
            </div>

          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Reports;
