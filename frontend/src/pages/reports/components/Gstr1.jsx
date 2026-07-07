import { useState, useEffect } from "react";
import { Download, CheckCircle, FileText, Loader2 } from "lucide-react";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import apiFetch from "../../../api/api";
import * as XLSX from "xlsx";

const Gstr1 = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState(null);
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
    if (format === 'xlsx' && data) {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "GSTR1");
      XLSX.writeFile(wb, "GSTR1.xlsx");
    }
    setExportMessage(`Successfully exported GSTR-1 Report as ${format.toUpperCase()}!`);
    setTimeout(() => setExportMessage(""), 4000);
  };

  const fetchData = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(
        `/api/reports/gstr1?startDate=${startDate}&endDate=${endDate}`
      );
      const result = await response.json();
      if (response.ok) {
        setData(result.data);
      } else {
        setError(result.message || "Failed to fetch GSTR-1 data");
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

  const summary = data ? data.reduce((acc, row) => {
    acc.totalTaxableValue += Number(row.taxableValue || 0);
    acc.totalGstAmount += Number(row.gstAmount || 0);
    acc.totalInvoiceValue += Number(row.invoiceTotal || 0);
    return acc;
  }, { totalTaxableValue: 0, totalGstAmount: 0, totalInvoiceValue: 0 }) : null;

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
              Total Invoice Value
            </span>
            <span className="text-lg font-extrabold text-[var(--primary)] block mt-1">
              {formatCurrency(summary.totalInvoiceValue)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Gross sales total
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Taxable Value
            </span>
            <span className="text-lg font-bold text-[var(--success)] block mt-1">
              {formatCurrency(summary.totalTaxableValue)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Excluding GST amount
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total GST Amount
            </span>
            <span className="text-lg font-bold text-[var(--warning)] block mt-1">
              {formatCurrency(summary.totalGstAmount)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Cumulative tax collected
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
              GSTR-1 Report
            </h3>
            <p className="text-[10px] text-[var(--text-muted)] font-bold mt-0.5">
              GST returns layout showing taxable supplies with tax details.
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
              Fetching GSTR-1 data from database…
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              Please enter valid date criteria to generate report data.
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">Invoice No.</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">GSTIN</th>
                  <th className="p-4 text-center">Rate (%)</th>
                  <th className="p-4 text-right">Taxable Value</th>
                  <th className="p-4 text-right">GST Amount</th>
                  <th className="p-4 text-right pr-6">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)] text-xs text-[var(--text-secondary)]">
                {data.map((row, index) => (
                  <tr key={index} className="hover:bg-[var(--primary-soft)]/50 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[var(--text-primary)]">
                      {row.invoiceNumber || "N/A"}
                    </td>
                    <td className="p-4">
                      {row.invoiceDate ? new Date(row.invoiceDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="p-4">
                      {row.customerName || "N/A"}
                    </td>
                    <td className="p-4 font-mono text-[10px]">
                      {row.gstNumber || "Unregistered"}
                    </td>
                    <td className="p-4 text-center">
                      {row.gstRate || 0}
                    </td>
                    <td className="p-4 text-right font-mono">
                      {formatCurrency(row.taxableValue)}
                    </td>
                    <td className="p-4 text-right font-mono">
                      {formatCurrency(row.gstAmount)}
                    </td>
                    <td className="p-4 text-right font-mono font-extrabold text-[var(--primary)] pr-6">
                      {formatCurrency(row.invoiceTotal)}
                    </td>
                  </tr>
                ))}
                {data.length > 0 && (
                  <tr className="bg-[var(--surface-secondary)]/80 font-bold border-t border-[var(--border)] text-[var(--text-primary)]">
                    <td colSpan="5" className="p-4 pl-6 text-right uppercase text-[10px]">Totals</td>
                    <td className="p-4 text-right font-mono">{formatCurrency(summary.totalTaxableValue)}</td>
                    <td className="p-4 text-right font-mono">{formatCurrency(summary.totalGstAmount)}</td>
                    <td className="p-4 text-right font-mono text-[var(--success)] pr-6">{formatCurrency(summary.totalInvoiceValue)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Gstr1;
