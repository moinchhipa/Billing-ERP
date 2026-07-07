import { useState } from "react";
import { Download, CheckCircle, Activity, Loader2 } from "lucide-react";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import apiFetch from "../../../api/api";
import * as XLSX from "xlsx";

const InventoryMovement = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exportMessage, setExportMessage] = useState("");

  const triggerExport = (format) => {
    if (format === 'xlsx' && data) {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "InventoryMovement");
      XLSX.writeFile(wb, "InventoryMovement.xlsx");
    }
    setExportMessage(`Successfully exported Inventory Movement Report as ${format.toUpperCase()}!`);
    setTimeout(() => setExportMessage(""), 4000);
  };

  const fetchData = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(
        `/api/reports/inventory-movement?startDate=${startDate}&endDate=${endDate}`
      );
      const result = await response.json();
      if (response.ok) {
        setData(result.data);
      } else {
        setError(result.message || "Failed to fetch Inventory Movement data");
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
    acc.totalTransactions += 1;
    if (row.transactionType === "OUT") {
      acc.stockOut += Number(row.quantity || 0);
    } else {
      acc.stockIn += Number(row.quantity || 0);
    }
    return acc;
  }, { totalTransactions: 0, stockIn: 0, stockOut: 0 }) : null;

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
              Total Transactions
            </span>
            <span className="text-lg font-extrabold text-[var(--primary)] block mt-1">
              {summary.totalTransactions}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Logged stock events
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Stock In
            </span>
            <span className="text-lg font-bold text-[var(--success)] block mt-1">
              +{summary.stockIn} Units
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Items added to inventory
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Stock Out
            </span>
            <span className="text-lg font-bold text-[var(--danger)] block mt-1">
              -{summary.stockOut} Units
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Items removed from inventory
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
              <Activity size={18} className="text-[var(--primary)] animate-pulse" />
              Inventory Movement
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Log of all incoming and outgoing stock transactions.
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
              Fetching Inventory Movement from database…
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              Please enter valid date criteria to generate report data.
            </div>
          ) : data.length === 0 ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              No inventory movement data available for the selected dates.
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">Date</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Reference</th>
                  <th className="p-4 text-center">Type</th>
                  <th className="p-4 text-right">Quantity</th>
                  <th className="p-4 text-right pr-6">New Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)] text-xs text-[var(--text-secondary)]">
                {data.map((row, index) => {
                  const isOut = row.transactionType === "OUT";
                  
                  return (
                    <tr key={index} className="hover:bg-[var(--primary-soft)]/50 transition-colors">
                      <td className="p-4 pl-6 font-mono text-[10px]">
                        {row.date ? new Date(row.date).toLocaleString() : "N/A"}
                      </td>
                      <td className="p-4 font-bold text-[var(--text-primary)]">
                        {row.name}
                      </td>
                      <td className="p-4 capitalize text-[10px]">
                        {row.referenceType || "N/A"}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-1 rounded-md border text-[10px] uppercase tracking-wider ${isOut ? 'text-[var(--danger)] bg-[var(--danger-bg)] border-[var(--danger)]/20' : 'text-[var(--success)] bg-[var(--success-bg)] border-[var(--success)]/20'}`}>
                          {row.transactionType}
                        </span>
                      </td>
                      <td className={`p-4 text-right font-mono font-bold ${isOut ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                        {isOut ? '-' : '+'}{row.quantity}
                      </td>
                      <td className="p-4 text-right font-mono font-bold pr-6">
                        {row.newStock}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryMovement;
