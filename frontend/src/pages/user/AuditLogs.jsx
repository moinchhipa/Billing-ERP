import React, { useState, useEffect } from 'react';
import apiFetch from "../../api/api";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import { History, Download, AlertCircle, ChevronDown } from 'lucide-react';
import * as XLSX from 'xlsx';

// Format table name for display (convert snake_case to Title Case)
const formatTableName = (tableName) => {
  if (!tableName) return '';
  return tableName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const AuditLogs = () => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState("");
  const [loadingTables, setLoadingTables] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const getTables = async () => {
      try {
        const response = await apiFetch("/api/users/audit-logs", { method: "GET" });
        if (response.ok) {
          const result = await response.json();
          const logs = result.data || [];
          const uniqueTables = Array.from(
            new Set(logs.map(log => log.tableName).filter(Boolean))
          ).sort();
          setAvailableTables(uniqueTables);
          if (uniqueTables.length > 0) {
            setSelectedTable(uniqueTables[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching tables:", error);
      } finally {
        setLoadingTables(false);
      }
    };
    getTables();
  }, []);

  const handleDownload = async () => {
    if (!startDate || !endDate) {
      setErrorMsg("Please select both start and end dates.");
      return;
    }
    if (!selectedTable) {
      setErrorMsg("No table selected.");
      return;
    }

    setDownloading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const url = `/api/users/audit-logs?startDate=${startDate}&endDate=${endDate}&tableName=${selectedTable}`;
      const response = await apiFetch(url, {
        method: "GET"
      });

      if (!response.ok) {
        throw new Error("Failed to fetch audit logs from the server.");
      }

      const result = await response.json();
      const logs = result.data || [];

      if (logs.length === 0) {
        setErrorMsg(`No audit logs found for ${formatTableName(selectedTable)} in this date range.`);
        return;
      }

      const dataToExport = logs.map(log => ({
        "Log ID": log.id,
        "Action": log.action ? log.action.toUpperCase() : '',
        "Table Name": formatTableName(log.tableName),
        "Record ID": log.recordId,
        "Old Values": log.oldValues ? JSON.stringify(log.oldValues, null, 2) : '',
        "New Values": log.newValues ? JSON.stringify(log.newValues, null, 2) : '',
        "Timestamp": new Date(log.createdAt).toLocaleString(),
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "AuditTrail");
      XLSX.writeFile(wb, `AuditLogs_${selectedTable}_${startDate}_to_${endDate}.xlsx`);
      setSuccessMsg(`Successfully exported ${logs.length} log entries.`);
    } catch (error) {
      console.error("Error downloading audit logs:", error);
      setErrorMsg(error.message || "An error occurred while fetching audit logs.");
    } finally {
      setDownloading(false);
    }
  };

  if (loadingTables) {
    return (
      <div className="flex justify-center py-12">
        <Loader text="Analyzing Audit Trail Sources..." />
      </div>
    );
  }

  if (availableTables.length === 0) {
    return (
      <div className="font-['DM_Sans',sans-serif] max-w-2xl mx-auto py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-[var(--surface-secondary)] flex items-center justify-center mx-auto mb-4 border border-[var(--border-light)]">
          <History size={24} className="text-[var(--text-muted)]" />
        </div>
        <h3 className="text-base font-bold text-[var(--text-primary)]">No Audit History</h3>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          There are no logs recorded for your account yet.
        </p>
      </div>
    );
  }

  return (
    <div className="font-['DM_Sans',sans-serif] max-w-2xl mx-auto py-4">
      {/* Header Banner */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] flex items-center justify-center shrink-0 shadow-lg shadow-[var(--primary)]/20">
          <History size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)] leading-tight">Audit Trail Export</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Export database activity and data modifications within a date range
          </p>
        </div>
      </div>

      <div className="bg-[var(--surface-secondary)]/55 border border-[var(--border-light)] rounded-2xl p-6 space-y-6">
        {/* Table Selector */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
            Audit Source (Table)
          </label>
          <div className="relative flex items-center border border-[var(--border)] rounded-xl px-4 h-12 bg-white transition-all focus-within:border-[var(--primary)] focus-within:ring-4 focus-within:ring-[var(--primary)]/10">
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-[var(--text-primary)] appearance-none cursor-pointer pr-8 font-medium"
            >
              {availableTables.map(t => (
                <option key={t} value={t}>
                  {formatTableName(t)}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 text-[var(--text-muted)] pointer-events-none shrink-0" size={16} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Start Date */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-[var(--border)] bg-white text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10 transition-all font-medium"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-[var(--border)] bg-white text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10 transition-all font-medium"
            />
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold">
            <AlertCircle size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-green-50 border border-green-100 rounded-xl text-green-700 text-xs font-semibold">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Download Button */}
        <div className="pt-2">
          <Button
            text={downloading ? "Generating Report..." : "Download Excel Report"}
            icon={<Download size={16} />}
            iconPosition="left"
            height="h-12"
            width="w-full"
            loading={downloading}
            onClick={handleDownload}
            className="bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-hover)] transition-all rounded-xl shadow-md shadow-[var(--primary)]/10"
          />
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;