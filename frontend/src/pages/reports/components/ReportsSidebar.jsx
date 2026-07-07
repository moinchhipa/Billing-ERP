import { TrendingUp, ChevronRight, FileText, PieChart, ShoppingCart, Package, Activity, Hash, Landmark } from "lucide-react";

const ReportsSidebar = ({ activeReportId, setActiveReportId }) => {
  const reports = [
    {
      id: "sales-summary",
      title: "Sales Summary",
      icon: <TrendingUp size={18} />,
      cat: "Revenue",
    },
    {
      id: "gstr1",
      title: "GSTR1",
      icon: <Landmark size={18} />,
      cat: "gst",
    },
    {
      id: "tax-summary",
      title: "Tax Summary",
      icon: <FileText size={18} />,
      cat: "gst",
    },
    {
      id: "hsn-summary",
      title: "HSN Summary",
      icon: <Hash size={18} />,
      cat: "gst",
    },
    {
      id: "invoice-status",
      title: "Invoice Status",
      icon: <PieChart size={18} />,
      cat: "Overview",
    },
    {
      id: "product-sales",
      title: "Product Sales",
      icon: <ShoppingCart size={18} />,
      cat: "Products",
    },
    {
      id: "inventory",
      title: "Inventory",
      icon: <Package size={18} />,
      cat: "Products",
    },
    {
      id: "inventory-movement",
      title: "Inventory Movement",
      icon: <Activity size={18} />,
      cat: "Products",
    },
  ];

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider pl-1">
        Report Modules ({reports.length})
      </p>
      <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-3 shadow-sm space-y-1">
        {reports.map((report) => (
          <button
            key={report.id}
            onClick={() => setActiveReportId(report.id)}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left cursor-pointer
              ${
                activeReportId === report.id
                  ? "bg-[var(--primary-soft)] border border-[var(--primary-light)] text-[var(--primary)]"
                  : "hover:bg-[var(--primary-soft)] border border-transparent text-[var(--text-secondary)]"
              }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
                  ${
                    activeReportId === report.id
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--primary-soft)] text-[var(--text-secondary)]"
                  }`}
              >
                {report.icon}
              </div>
              <div>
                <h4 className="text-xs font-bold leading-tight">
                  {report.title}
                </h4>
                <span className="text-[9px] text-[var(--text-muted)] font-medium tracking-wide uppercase mt-0.5 inline-block">
                  {report.cat}
                </span>
              </div>
            </div>
            <ChevronRight
              size={14}
              className="text-[var(--text-muted)] shrink-0"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ReportsSidebar;
