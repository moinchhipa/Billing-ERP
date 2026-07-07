import { useState, useEffect } from "react";
import { Download, CheckCircle, TrendingUp, Loader2 } from "lucide-react";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import apiFetch from "../../../api/api";
import * as XLSX from "xlsx";

const SalesSummary = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exportMessage, setExportMessage] = useState("");

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(val || 0);
  };

  const triggerExport = (format) => {
    if (format === 'xlsx' && summary) {
      const ws = XLSX.utils.json_to_sheet([summary]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "SalesSummary");
      XLSX.writeFile(wb, "SalesSummary.xlsx");
    }
    setExportMessage(`Successfully exported Sales Summary Report as ${format.toUpperCase()}!`);
    setTimeout(() => setExportMessage(""), 4000);
  };

  const fetchSummary = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(
        `/api/reports/sales-summary?startDate=${startDate}&endDate=${endDate}`
      );
      const result = await response.json();
      if (response.ok) {
        setSummary(result.data);
      } else {
        setError(result.message || "Failed to fetch sales summary");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 font-['DM_Sans',sans-serif]">
      {exportMessage && (
        <div className="bg-[var(--success-bg)] border border-[var(--success)]/20 text-[var(--success)] rounded-2xl p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-3 duration-300">
          <CheckCircle size={18} className="text-[var(--success)] shrink-0" />
          <span className="text-xs font-bold">{exportMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-[var(--danger-bg)] border border-[var(--danger)]/20 text-[var(--danger)] rounded-2xl p-4 flex items-center gap-3">
          <span className="text-xs font-bold">{error}</span>
        </div>
      )}

      {/* Overview Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Gross Sales (Incl. Tax)
            </span>
            <span className="text-lg font-extrabold text-[var(--primary)] block mt-1">
              {formatCurrency(summary.totalSales)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Across {summary.totalInvoices} invoice(s)
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Taxable Sales (Excl. Tax)
            </span>
            <span className="text-lg font-bold text-[var(--success)] block mt-1">
              {formatCurrency(summary.netSales)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Net operating revenue
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Tax Collected
            </span>
            <span className="text-lg font-bold text-[var(--warning)] block mt-1">
              {formatCurrency(summary.totalTax)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              IGST, CGST, SGST
            </span>
          </div>
        </div>
      )}

      {/* Main Report Table Container */}
      <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-3xl overflow-hidden shadow-sm">
        {/* Table Header Section */}
        <div className="p-5 border-b border-[var(--border-light)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-black text-[var(--text)]">
              Sales Summary Report
            </h3>
            <p className="text-[10px] text-[var(--text-muted)] font-bold mt-0.5">
              Consolidated financial metrics compiled from sales data.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              text="XLSX"
              icon={<Download size={13} />}
              iconPosition="left"
              variant="secondary"
              height="h-[34px]"
              width="w-auto"
              className="px-3 text-xs font-bold"
              onClick={() => triggerExport("xlsx")}
              disabled={loading || !summary}
            />
          </div>
        </div>

        {/* Date Filters */}
        <div className="p-5 border-b border-[var(--border-light)] bg-[var(--surface)] grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              height="h-10"
              className="border-[var(--border)] text-xs text-[var(--text-secondary)]"
            />
          </div>
          <div>
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              height="h-10"
              className="border-[var(--border)] text-xs text-[var(--text-secondary)]"
            />
          </div>
          <div>
            <Button
              text="Generate Report"
              height="h-10"
              className="w-full text-xs font-bold"
              onClick={fetchSummary}
              disabled={loading || !startDate || !endDate}
            />
          </div>
        </div>

        {/* Table Data Previewer container */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-[var(--text-muted)] gap-2 text-xs">
              <Loader2 size={16} className="animate-spin text-[var(--primary)]" />
              Fetching report aggregates from database…
            </div>
          ) : !summary ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              Please enter valid date criteria to generate report data.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">Report Period</th>
                  <th className="p-4 text-center">Invoice Count</th>
                  <th className="p-4 text-right">Taxable Revenue (Net)</th>
                  <th className="p-4 text-right">Tax Collected</th>
                  <th className="p-4 text-right pr-6">Gross Invoiced Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)] text-xs text-[var(--text-secondary)]">
                <tr className="hover:bg-[var(--primary-soft)]/50 transition-colors">
                  <td className="p-4 pl-6 font-bold text-[var(--text-primary)]">
                    {startDate} to {endDate}
                  </td>
                  <td className="p-4 text-center font-mono font-semibold">
                    {summary.totalInvoices}
                  </td>
                  <td className="p-4 text-right font-mono text-[var(--text-secondary)]">
                    {formatCurrency(summary.netSales)}
                  </td>
                  <td className="p-4 text-right font-mono text-[var(--text-secondary)]">
                    {formatCurrency(summary.totalTax)}
                  </td>
                  <td className="p-4 text-right font-mono font-extrabold text-[var(--primary)] pr-6">
                    {formatCurrency(summary.totalSales)}
                  </td>
                </tr>
                <tr className="bg-[var(--surface-secondary)]/80 font-bold border-t border-[var(--border)] text-[var(--text-primary)]">
                  <td className="p-4 pl-6">Summary Metrics</td>
                  <td className="p-4 text-center font-mono">{summary.totalInvoices}</td>
                  <td className="p-4 text-right font-mono">{formatCurrency(summary.netSales)}</td>
                  <td className="p-4 text-right font-mono">{formatCurrency(summary.totalTax)}</td>
                  <td className="p-4 text-right font-mono text-[var(--success)] pr-6">{formatCurrency(summary.totalSales)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesSummary;
