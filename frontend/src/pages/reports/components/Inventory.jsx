import { useState } from "react";
import { Download, CheckCircle, Package, Loader2, AlertTriangle } from "lucide-react";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import apiFetch from "../../../api/api";
import * as XLSX from "xlsx";

const Inventory = () => {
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
      XLSX.utils.book_append_sheet(wb, ws, "Inventory");
      XLSX.writeFile(wb, "Inventory.xlsx");
    }
    setExportMessage(`Successfully exported Inventory Report as ${format.toUpperCase()}!`);
    setTimeout(() => setExportMessage(""), 4000);
  };

  const fetchData = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(
        `/api/reports/inventory?startDate=${startDate}&endDate=${endDate}`
      );
      const result = await response.json();
      if (response.ok) {
        setData(result.data);
      } else {
        setError(result.message || "Failed to fetch Inventory data");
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
    acc.totalItems += 1;
    if (row.trackInventory) {
      acc.totalStock += Number(row.currentStock || 0);
      if (Number(row.currentStock || 0) <= Number(row.minimumStock || 0)) {
        acc.lowStockItems += 1;
      }
    }
    return acc;
  }, { totalItems: 0, totalStock: 0, lowStockItems: 0 }) : null;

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
              Total Products
            </span>
            <span className="text-lg font-extrabold text-[var(--primary)] block mt-1">
              {summary.totalItems}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Unique items in catalog
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Total Stock Volume
            </span>
            <span className="text-lg font-bold text-[var(--success)] block mt-1">
              {summary.totalStock} Units
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Cumulative units across all products
            </span>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Low Stock Alerts
            </span>
            <span className="text-lg font-bold text-[var(--danger)] block mt-1 flex items-center gap-2">
              {summary.lowStockItems}
              {summary.lowStockItems > 0 && <AlertTriangle size={16} className="text-[var(--danger)]" />}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              Items near or below minimum stock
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
              <Package size={18} className="text-[var(--primary)] animate-pulse" />
              Inventory Status
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Real-time monitoring of product catalog and stock levels.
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
              Fetching Inventory from database…
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              Please enter valid date criteria to generate report data.
            </div>
          ) : data.length === 0 ? (
            <div className="py-16 text-center text-[var(--text-muted)] text-xs italic">
              No inventory data available for the selected dates.
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">SKU</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right">Min Stock</th>
                  <th className="p-4 text-right">Current Stock</th>
                  <th className="p-4 text-center pr-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)] text-xs text-[var(--text-secondary)]">
                {data.map((row, index) => {
                  const isTracked = row.trackInventory;
                  const currentStock = Number(row.currentStock || 0);
                  const minStock = Number(row.minimumStock || 0);
                  const isLowStock = isTracked && currentStock <= minStock;

                  return (
                    <tr key={index} className="hover:bg-[var(--primary-soft)]/50 transition-colors">
                      <td className="p-4 pl-6 font-mono text-[10px]">
                        {row.sku || "N/A"}
                      </td>
                      <td className="p-4 font-bold text-[var(--text-primary)]">
                        {row.name}
                      </td>
                      <td className="p-4 capitalize">
                        {row.productType}
                      </td>
                      <td className="p-4 text-right font-mono">
                        {isTracked ? minStock : "N/A"}
                      </td>
                      <td className="p-4 text-right font-mono">
                        {isTracked ? (
                          <span className={`px-2 py-0.5 rounded-full ${isLowStock ? 'bg-[var(--danger-bg)] text-[var(--danger)] font-bold' : ''}`}>
                            {currentStock}
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                      <td className="p-4 text-center pr-6">
                        <span className={`px-2 py-1 rounded-md border text-[10px] uppercase tracking-wider ${row.isActive ? 'text-[var(--success)] bg-[var(--success-bg)] border-[var(--success)]/20' : 'text-[var(--text-muted)] bg-[var(--surface-secondary)] border-[var(--border-light)]'}`}>
                          {row.isActive ? 'Active' : 'Inactive'}
                        </span>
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

export default Inventory;
