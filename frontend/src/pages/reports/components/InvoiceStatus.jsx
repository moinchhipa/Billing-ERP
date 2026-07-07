import { useState } from "react";
import { Download, CheckCircle, PieChart, Loader2 } from "lucide-react";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import apiFetch from "../../../api/api";
import * as XLSX from "xlsx";

const InvoiceStatus = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exportMessage, setExportMessage] = useState("");

  const triggerExport = (format) => {
    if (format === 'xlsx' && data) {
      const ws = XLSX.utils.json_to_sheet([data]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "InvoiceStatus");
      XLSX.writeFile(wb, "InvoiceStatus.xlsx");
    }
    setExportMessage(`Successfully exported Invoice Status Report as ${format.toUpperCase()}!`);
    setTimeout(() => setExportMessage(""), 4000);
  };

  const fetchData = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(
        `/api/reports/invoice-status?startDate=${startDate}&endDate=${endDate}`
      );
      const result = await response.json();
      if (response.ok) {
        setData(result.data);
      } else {
        setError(result.message || "Failed to fetch Invoice Status data");
        setData(null);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const totalInvoices = data
    ? Object.values(data).reduce((acc, val) => acc + (Number(val) || 0), 0)
    : 0;

  const formatStatus = (status) => {
    return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid": return "text-[var(--success)] bg-[var(--success-bg)] border-[var(--success)]/20";
      case "partially_paid": return "text-blue-600 bg-blue-50 border-blue-200";
      case "sent": return "text-[var(--primary)] bg-[var(--primary-soft)] border-[var(--primary-light)]";
      case "draft": return "text-gray-600 bg-gray-50 border-gray-200";
      case "overdue": return "text-[var(--danger)] bg-[var(--danger-bg)] border-[var(--danger)]/20";
      case "cancelled": return "text-[var(--text-muted)] bg-[var(--surface-secondary)] border-[var(--border-light)]";
      default: return "text-[var(--text-secondary)] bg-[var(--surface)] border-[var(--border-light)]";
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
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Invoices
            </span>
            <span className="text-lg font-extrabold text-[var(--primary)] block mt-1">
              {totalInvoices}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              All generated invoices
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Paid Invoices
            </span>
            <span className="text-lg font-bold text-[var(--success)] block mt-1">
              {data.paid || 0}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Successfully cleared
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Overdue Invoices
            </span>
            <span className="text-lg font-bold text-[var(--danger)] block mt-1">
              {data.overdue || 0}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Requires attention
            </span>
          </div>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-sm overflow-hidden">
        {/* Header with Export Options */}
        <div className="p-6 border-b border-[var(--border-light)] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--surface-secondary)]/50">
          <div>
            <h3 className="text-base font-extrabold text-[var(--text-primary)] leading-tight flex items-center gap-2">
              <PieChart size={18} className="text-[var(--primary)] animate-pulse" />
              Invoice Status Report
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Distribution of invoices by their current life-cycle status.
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
              disabled={loading || !data}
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
              onClick={fetchData}
              disabled={loading || !startDate || !endDate}
            />
          </div>
        </div>

        {/* Table Data Previewer container */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-[var(--text-muted)] gap-2 text-xs">
              <Loader2 size={16} className="animate-spin text-[var(--primary)]" />
              Fetching Invoice Status from database…
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              Please enter valid date criteria to generate report data.
            </div>
          ) : totalInvoices === 0 ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              No invoice data available for the selected dates.
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6 w-1/2">Invoice Status</th>
                  <th className="p-4 text-right w-1/4">Count</th>
                  <th className="p-4 text-right pr-6 w-1/4">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)] text-xs text-[var(--text-secondary)]">
                {Object.entries(data).map(([status, count], index) => {
                  const percentage = totalInvoices > 0 ? ((count / totalInvoices) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={index} className="hover:bg-[var(--primary-soft)]/50 transition-colors">
                      <td className="p-4 pl-6 font-bold text-[var(--text-primary)]">
                        <span className={`px-2 py-1 rounded-md border text-[10px] uppercase tracking-wider ${getStatusColor(status)}`}>
                          {formatStatus(status)}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono text-sm">
                        {count}
                      </td>
                      <td className="p-4 text-right font-mono pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <span>{percentage}%</span>
                          <div className="w-16 h-1.5 bg-[var(--border-light)] rounded-full overflow-hidden hidden sm:block">
                            <div className="h-full bg-[var(--primary)] rounded-full" style={{ width: `${percentage}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceStatus;
