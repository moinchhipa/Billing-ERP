import { useState, useEffect } from "react";
import {
  CircleDollarSign,
  Plus,
  X,
  Check,
  ShieldCheck,
  FileText,
  Calendar,
  Receipt,
  FileSpreadsheet,
  CheckCircle,
  Percent
} from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import { useModal } from "../../context/ModalContext";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";
import apiFetch from "../../api/api";

const Accounts = () => {
  const { alert } = useModal();
  const [filter, setFilter] = useState("month"); // day, week, month, year, custom
  const [category, setCategory] = useState("overall"); // overall, software, hardware
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [includeNonGst, setIncludeNonGst] = useState(false);
  const [stats, setStats] = useState({
    gstSales: 0,
    gstTax: 0,
    nonGstSales: 0,
    invoices: [],
    nonGstBills: []
  });
  const [loading, setLoading] = useState(true);

  // Modal State for Add Non-GST Bill
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [billForm, setBillForm] = useState({
    description: "",
    customerName: "",
    billDate: new Date().toISOString().split("T")[0],
    totalAmount: "",
    category: "software"
  });
  const [submittingBill, setSubmittingBill] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      let url = `/api/accounts/stats?filter=${filter}&category=${category}`;
      if (filter === "custom") {
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;
      }
      const res = await apiFetch(url, { method: "GET" });
      const result = await res.json();
      if (res.ok) {
        setStats(result.data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [filter, startDate, endDate, category]);

  const handleAddBill = async (e) => {
    e.preventDefault();
    if (!billForm.customerName || !billForm.billDate || !billForm.totalAmount) {
      await alert("Customer Name, Bill Date and Total Amount are required");
      return;
    }
    try {
      setSubmittingBill(true);
      const res = await apiFetch("/api/accounts/non-gst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(billForm)
      });
      const result = await res.json();
      if (res.ok) {
        await alert("Non-GST Bill Added successfully");
        setIsModalOpen(false);
        setBillForm({
          description: "",
          customerName: "",
          billDate: new Date().toISOString().split("T")[0],
          totalAmount: "",
          category: "software"
        });
        fetchStats();
      } else {
        await alert(result.message || "Failed to add bill");
      }
    } catch (error) {
      console.error(error);
      await alert("Failed to add Non-GST Bill");
    } finally {
      setSubmittingBill(false);
    }
  };

  // Combine lists based on checkbox
  const displayInvoices = stats.invoices || [];
  const displayNonGst = includeNonGst ? (stats.nonGstBills || []) : [];

  const combinedTransactions = [
    ...displayInvoices.map(inv => ({
      id: `gst-${inv.id}`,
      type: "GST Invoice",
      number: inv.invoiceNumber,
      customer: inv.customerName || "N/A",
      date: inv.invoiceDate,
      amount: Number(inv.total),
      tax: Number(inv.taxAmmount),
      status: inv.status
    })),
    ...displayNonGst.map(bill => ({
      id: `nongst-${bill.id}`,
      type: "Non-GST Bill",
      number: bill.description || "Manual Bill",
      customer: bill.customerName,
      date: bill.billDate,
      amount: Number(bill.totalAmount),
      tax: 0,
      status: "paid"
    }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  // Compute stats based on toggle
  const totalSales = includeNonGst 
    ? Number(stats.gstSales) + Number(stats.nonGstSales)
    : Number(stats.gstSales);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(val);
  };

  return (
    <MainLayout>
      <div className="w-full mb-12 mt-4 font-['DM_Sans',sans-serif]">
        <div className="max-w-[1200px] mx-auto space-y-6">
          {/* ── Page Header ── */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--primary-soft)] flex items-center justify-center shrink-0">
                <CircleDollarSign size={24} className="text-[var(--primary)]" />
              </div>
              <div>
                <h1 className="text-[20px] font-bold text-[var(--text-primary)] leading-tight">Accounts Summary</h1>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Track business performance, taxes, and log manual bills.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                text="Add Non-GST Bill"
                icon={<Plus size={16} />}
                iconPosition="left"
                height="h-10"
                width="w-auto"
                className="px-5 text-xs font-bold rounded-xl transition-all shadow-md shadow-[var(--primary)]/10"
                onClick={() => setIsModalOpen(true)}
              />
            </div>
          </div>

          {/* ── Category Selector Tabs ── */}
          <div className="flex gap-2 border-b border-[var(--border-light)] pb-px">
            {["overall", "software", "hardware"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-6 py-2.5 text-sm font-bold border-b-2 transition-all cursor-pointer capitalize ${
                  category === cat
                    ? "border-[var(--primary)] text-[var(--primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* ── Filters & Checkbox Toolbar ── */}
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm">
            <div className="flex flex-wrap gap-2">
              {["day", "week", "month", "year", "custom"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    filter === f
                      ? "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-light)]"
                      : "bg-white text-[var(--text-secondary)] border border-[var(--border)] hover:bg-slate-50"
                  }`}
                >
                  {f === "day" ? "Today" : f === "week" ? "This Week" : f === "month" ? "This Month" : f === "year" ? "This Year" : "Custom Date"}
                </button>
              ))}
            </div>

            {/* Custom Date Picker Inputs */}
            {filter === "custom" && (
              <div className="flex items-center gap-3 flex-wrap">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-[var(--border)] rounded-xl bg-white focus:outline-none focus:border-[var(--primary)]"
                />
                <span className="text-[11px] text-[var(--text-muted)] font-semibold">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-[var(--border)] rounded-xl bg-white focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            )}

            {/* Toggle Non-GST Checkbox */}
            <div className="flex items-center gap-3">
              <label className="relative flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeNonGst}
                  onChange={(e) => setIncludeNonGst(e.target.checked)}
                  className="w-4.5 h-4.5 rounded-lg border-[var(--border)] bg-white text-[var(--primary)] focus:ring-[var(--primary)]/10 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Include Non-GST Bills
                </span>
              </label>
            </div>
          </div>

          {/* ── Summary Stats Grid ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Revenue */}
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 relative shadow-sm overflow-hidden">
              <div className="absolute right-4 top-4 w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center">
                <FileSpreadsheet size={18} className="text-[var(--info)]" />
              </div>
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Total Revenue (Sales)
              </span>
              <span className="text-2xl font-black text-[var(--text-primary)] block mt-2">
                {formatCurrency(totalSales)}
              </span>
              <p className="text-[11px] text-[var(--text-secondary)] mt-2 font-medium">
                {includeNonGst ? "Includes GST & Non-GST sales" : "GST Invoices only"}
              </p>
            </div>

            {/* Total Tax */}
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 relative shadow-sm overflow-hidden">
              <div className="absolute right-4 top-4 w-10 h-10 rounded-xl bg-[var(--warning-bg)] flex items-center justify-center">
                <Percent size={18} className="text-[var(--warning)]" />
              </div>
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Total Tax Collected
              </span>
              <span className="text-2xl font-black text-[var(--text-primary)] block mt-2">
                {formatCurrency(Number(stats.gstTax))}
              </span>
              <p className="text-[11px] text-[var(--text-secondary)] mt-2 font-medium">
                Tax collected from GST Invoices
              </p>
            </div>

            {/* Non-GST Sales */}
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 relative shadow-sm overflow-hidden">
              <div className="absolute right-4 top-4 w-10 h-10 rounded-xl bg-[var(--success-bg)] flex items-center justify-center">
                <Receipt size={18} className="text-[var(--success)]" />
              </div>
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Manual Non-GST Revenue
              </span>
              <span className="text-2xl font-black text-[var(--text-primary)] block mt-2">
                {formatCurrency(Number(stats.nonGstSales))}
              </span>
              <p className="text-[11px] text-[var(--text-secondary)] mt-2 font-medium">
                Sales added manually without GST
              </p>
            </div>
          </div>

          {/* ── Transactions List Card ── */}
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 shadow-sm">
            <h2 className="text-[16px] font-bold text-[var(--text-primary)] mb-5">Transactions Log</h2>

            {loading ? (
              <Loader text="Loading Transactions..." />
            ) : combinedTransactions.length === 0 ? (
              <div className="py-12 text-center text-[var(--text-muted)] font-medium">
                No transactions recorded within this range.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-light)] text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Invoice # / Description</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Tax (GST)</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px]">
                    {combinedTransactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-[var(--border-light)] last:border-0 hover:bg-[var(--surface-secondary)]/30 transition-colors">
                        <td className="py-3.5 px-4 font-semibold">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tx.type === "GST Invoice"
                              ? "bg-[var(--info-bg)] text-[var(--info)]"
                              : "bg-[var(--success-bg)] text-[var(--success)]"
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">{tx.number}</td>
                        <td className="py-3.5 px-4 text-[var(--text-secondary)] font-semibold">{tx.customer}</td>
                        <td className="py-3.5 px-4 text-[var(--text-secondary)] font-medium">
                          {tx.date ? new Date(tx.date).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="py-3.5 px-4 text-[var(--text-secondary)] font-semibold">
                          {tx.tax > 0 ? formatCurrency(tx.tax) : "—"}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            tx.status === "paid"
                              ? "text-green-700 bg-green-50"
                              : tx.status === "partially_paid"
                              ? "text-blue-700 bg-blue-50"
                              : "text-amber-700 bg-amber-50"
                          }`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Add Non-GST Bill Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-5 top-5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] bg-transparent border-0 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-[17px] font-bold text-[var(--text-primary)] mb-1">Add Manual Non-GST Bill</h3>
            <p className="text-xs text-[var(--text-muted)] mb-5">
              Record sales that are exempt or conducted without GST.
            </p>

            <form onSubmit={handleAddBill} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Description
                </label>
                <textarea
                  value={billForm.description}
                  onChange={(e) => setBillForm({ ...billForm, description: e.target.value })}
                  placeholder="e.g. Exempted items manual sales..."
                  className="w-full px-3 py-2 text-xs border border-[var(--border)] rounded-xl bg-white focus:outline-none focus:border-[var(--primary)] resize-y min-h-[70px] font-sans"
                />
              </div>

              <Input
                label="Customer Name"
                required
                value={billForm.customerName}
                onChange={(e) => setBillForm({ ...billForm, customerName: e.target.value })}
                placeholder="e.g. John Doe"
                className="border-[var(--border)] text-xs"
              />

              <Input
                label="Bill Date"
                type="date"
                required
                value={billForm.billDate}
                onChange={(e) => setBillForm({ ...billForm, billDate: e.target.value })}
                className="border-[var(--border)] text-xs"
              />

              <Input
                label="Total Amount (₹)"
                type="number"
                required
                value={billForm.totalAmount}
                onChange={(e) => setBillForm({ ...billForm, totalAmount: e.target.value })}
                placeholder="0.00"
                className="border-[var(--border)] text-xs"
              />

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Category
                </label>
                <select
                  value={billForm.category}
                  onChange={(e) => setBillForm({ ...billForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs border border-[var(--border)] rounded-xl bg-white focus:outline-none focus:border-[var(--primary)] font-medium text-[var(--text-secondary)]"
                >
                  <option value="software">Software</option>
                  <option value="hardware">Hardware</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border-light)]">
                <Button
                  text="Cancel"
                  variant="ghost"
                  height="h-10"
                  width="w-auto"
                  className="px-5 border border-slate-200 text-xs font-semibold rounded-xl text-[var(--text-secondary)] hover:bg-slate-50"
                  onClick={() => setIsModalOpen(false)}
                  type="button"
                />
                <Button
                  text="Add Bill"
                  icon={<Plus size={14} />}
                  iconPosition="left"
                  height="h-10"
                  width="w-auto"
                  className="px-5 bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-hover)] rounded-xl text-xs"
                  loading={submittingBill}
                  type="submit"
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Accounts;
