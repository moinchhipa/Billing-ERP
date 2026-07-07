import React, { useEffect, useState } from "react";
import {
  Mail, Phone, Building2, MapPin, FileText,
  Search, UserPlus, Trash2, Edit2, X, Check,
  Loader2, ShieldCheck, Users, Users2, MoreVertical, Calendar, User, Filter, LayoutGrid, List
} from "lucide-react";
import apiFetch from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import { useModal } from "../../context/ModalContext";
import Input from "../../components/ui/Input";

const AVATAR_PALETTES = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-teal-100 text-teal-700",
  "bg-fuchsia-100 text-fuchsia-700",
];
const getAvatar = (name = "") =>
  AVATAR_PALETTES[name.charCodeAt(0) % AVATAR_PALETTES.length];

const FORM_FIELDS = [
  { key: "name",           label: "Customer Name",    type: "text",     required: true,  col: 1 },
  { key: "companyName",    label: "Company Name",     type: "text",     required: false, col: 1 },
  { key: "email",          label: "Email Address",    type: "email",    required: false, col: 1 },
  { key: "phone",          label: "Phone Number",     type: "tel",      required: true,  col: 1 },
  { key: "billingAddress", label: "Billing Address",  type: "textarea", required: true,  col: 2 },
  { key: "gstNumber",      label: "Tax / GST Number", type: "text",     required: false, col: 2 },
];

const InfoRow = ({ icon: Icon, text }) => (
  <div className="flex items-center gap-3 text-[13px] font-medium text-[var(--text-secondary)]">
    <Icon size={16} className="text-[var(--text-muted)] shrink-0" />
    {text
      ? <span className="truncate">{text}</span>
      : <span className="italic opacity-60">Unspecified</span>
    }
  </div>
);

/* ─── Input / Textarea shared style ─── */
const fieldCls = "w-full border border-slate-100 bg-slate-50 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-300 outline-none focus:border-[var(--primary)] focus:bg-white focus:shadow-[0_0_0_3px_#e0e7ff] transition-all";

const Customers = () => {
  const { confirm } = useModal();
  const { currentUser } = useAuth();

  const [customers, setCustomers]             = useState([]);
  const [search, setSearch]                   = useState("");
  const [loading, setLoading]                 = useState(true);
  const [isModalOpen, setIsModalOpen]         = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving]                   = useState(false);
  const [errors, setErrors]                   = useState({});
  const [formData, setFormData]               = useState({
    name: "", companyName: "", email: "", phone: "", billingAddress: "", gstNumber: "",
  });

  useEffect(() => { fetchCustomers(); }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/customers");
      const result = await res.json();
      setCustomers(result.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setFormData({ name: "", companyName: "", email: "", phone: "", billingAddress: "", gstNumber: "" });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name || "", companyName: c.companyName || "",
      email: c.email || "", phone: c.phone || "",
      billingAddress: c.billingAddress || "", gstNumber: c.gstNumber || "",
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Frontend validation
    const newErrors = {};
    if (!formData.name?.trim()) {
      newErrors.name = "Customer Name is required";
    }
    if (!formData.phone?.trim()) {
      newErrors.phone = "Phone Number is required";
    }
    if (!formData.billingAddress?.trim()) {
      newErrors.billingAddress = "Billing Address is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      if (editingCustomer) {
        const res = await apiFetch(`/api/customers/${editingCustomer.id}`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData),
        });
        if (res.ok) fetchCustomers();
      } else {
        const res = await apiFetch("/api/customers", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData),
        });
        if (res.ok) fetchCustomers();
      }
      setIsModalOpen(false);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!(await confirm("Are you sure you want to delete this customer?"))) return;
    try {
      const res = await apiFetch(`/api/customers/${id}`, { method: "DELETE" });
      if (res.ok) setCustomers(customers.filter(c => c.id !== id));
    } catch (e) { console.error(e); }
  };

  const filtered = customers.filter((item) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    const isCreator = currentUser?.id && String(item.createdBy) === String(currentUser.id);
    return isCreator
      ? item.name?.toLowerCase().includes(term) || item.phone?.toLowerCase().includes(term)
      : item.phone?.toLowerCase().includes(term);
  });

  return (
    <MainLayout>
      <div className="w-full mb-55 mt-4 font-['DM_Sans',sans-serif]">
        <div className="max-w-[1200px] mx-auto space-y-6">

          {/* ── Page Header ── */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                <Users size={24} className="text-[var(--info)]" />
              </div>
              <div>
                <h1 className="text-[20px] font-bold text-[var(--text-primary)] leading-tight">Customers</h1>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Manage and view all customers in your portfolio
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--success-bg)] border border-[var(--success)]/20 rounded-lg">
                <ShieldCheck size={16} className="text-[var(--success)]" />
                <span className="text-[12px] font-bold text-[var(--success)] cursor-pointer">Data Encrypted</span>
              </div>
              
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search customers..."
                icon={<Search size={16} />}
                width="w-64"
                height="h-10"
                className="rounded-xl border-[var(--border)] focus-within:border-[var(--primary)]"
              />

              <Button
                text="Add Customer"
                icon={<UserPlus size={16} />}
                iconPosition="left"
                height="h-[40px]"
                width="w-auto"
                className="px-5 bg-[var(--info)] hover:bg-[var(--info)]/90 text-white rounded-lg shadow-sm"
                onClick={handleOpenCreate}
              />
            </div>
          </div>

          {/* ── Statistics Sub-header ── */}
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 border-r border-[var(--border-light)] pr-6">
                <div className="w-12 h-12 rounded-full bg-[var(--info-bg)]/50 flex items-center justify-center shrink-0">
                  <Users size={24} className="text-[var(--info)]" />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Customers</p>
                  <p className="text-[28px] font-bold text-[var(--text-primary)] leading-none mb-1">{customers.length}</p>
                  <p className="text-[12px] text-[var(--text-secondary)]">Across your portfolio</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                  <Users size={20} className="text-[var(--info)]" />
                </div>
                <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                  Showing {filtered.length} of {customers.length} customers
                </span>
              </div>
            </div>
          </div>

          {/* ── Grid ── */}
          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400 gap-2 text-sm">
              <Loader2 size={18} className="animate-spin" /> Loading customer portfolio…
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[var(--surface)] rounded-2xl border border-dashed border-slate-200 text-slate-400 gap-3">
              <Users2 size={36} className="opacity-25" />
              <p className="text-sm">No records match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((customer) => {
                const avatar = getAvatar(customer.name);
                const isOwn  = currentUser?.id && String(customer.createdBy) === String(currentUser.id);
                return (
                  <div
                    key={customer.id}
                    className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-sm hover:shadow-md transition-all group flex flex-col relative overflow-hidden"
                  >
                    <div className="p-6 flex flex-col flex-1 z-10">
                      {/* Header row */}
                      <div className="flex items-start justify-between gap-3 mb-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-[50px] h-[50px] rounded-full ${avatar} flex items-center justify-center text-[22px] font-medium shrink-0`}>
                            {customer.name?.charAt(0).toUpperCase() || "C"}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2 className="text-[16px] font-bold text-[var(--text-primary)] leading-tight">{customer.name}</h2>
                              <span className="text-[9px] bg-[var(--info-bg)] text-[var(--info)] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                                NEW
                              </span>
                            </div>
                            <p className="text-[13px] text-[var(--text-secondary)] mt-1 font-medium">
                              {customer.companyName || "No Company"}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="relative group/menu shrink-0">
                          <Button
                            icon={<MoreVertical size={18} />}
                            width="w-8"
                            height="h-8"
                            variant="ghost"
                            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full cursor-pointer"
                          />
                          <div className="absolute right-0 top-8 bg-[var(--surface)] border border-[var(--border-light)] shadow-lg flex flex-col min-w-[120px] opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-20">
                            <button onClick={() => handleOpenEdit(customer)} className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--info)] hover:bg-[var(--surface-secondary)] text-left transition-colors cursor-pointer">
                              <Edit2 size={14} /> Edit
                            </button>
                            <button onClick={() => handleDelete(customer.id)} className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--danger-bg)] text-left transition-colors cursor-pointer">
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Info rows */}
                      <div className="space-y-4 flex-1 border-t border-[var(--border-light)] py-6">
                        <InfoRow icon={Mail}     text={customer.email} />
                        <InfoRow icon={Phone}    text={customer.phone} />
                        <InfoRow icon={MapPin}   text={customer.billingAddress} />
                        <InfoRow icon={FileText} text={customer.gstNumber || null} />
                      </div>

                      {/* Card footer */}
                      <div className="pt-5 border-t border-[var(--border-light)] flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide flex items-center gap-1.5">
                            <Calendar size={12} /> Added on
                          </span>
                          <span className="text-[13px] font-bold text-[var(--text-primary)]">
                            {new Date(customer.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 items-end">
                          <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide flex items-center gap-1.5">
                            Added by
                          </span>
                          <div className="flex items-center gap-1.5 bg-[var(--surface-secondary)] px-2 py-1 rounded-full border border-[var(--border-light)]">
                            <div className="w-4 h-4 rounded-full bg-[var(--info)] text-white flex items-center justify-center">
                              <User size={10} />
                            </div>
                            <span className="text-[12px] font-bold text-[var(--text-primary)]">Admin</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Bottom Gradient Border */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--info)]/20 via-[var(--success)]/20 to-[var(--info)]/20" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[var(--surface)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">

            {/* Modal Banner */}
            <div className="bg-[var(--primary)] px-7 py-6 relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/[0.04]" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/[0.08] flex items-center justify-center shrink-0">
                    <UserPlus size={18} className="text-blue-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white leading-tight">
                      {editingCustomer ? "Update Customer" : "Add New Customer"}
                    </h3>
                    <p className="text-[11px] text-blue-300 mt-0.5">
                      {editingCustomer ? "Edit the details below and save" : "Fill in the customer details"}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsModalOpen(false)}
                  icon={<X size={16} />}
                  width="w-8"
                  height="h-8"
                  variant="ghost"
                  className="bg-white/[0.08] hover:bg-white/[0.16] text-slate-300 hover:text-white rounded-xl active:scale-95"
                />
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-7 py-6 space-y-4 overflow-y-auto max-h-[65vh]">
              <div className="grid grid-cols-2 gap-4">
                {FORM_FIELDS.filter(f => f.col === 1).map(({ key, label, type, required }) => (
                  <Input
                    key={key}
                    label={label}
                    type={type}
                    required={required}
                    value={formData[key]}
                    error={errors[key]}
                    onChange={e => {
                      let val = e.target.value;
                      if (key === "phone") {
                        val = val.replace(/\D/g, "").slice(0, 10);
                      }
                      setFormData({ ...formData, [key]: val });
                      if (errors[key]) {
                        setErrors(prev => ({ ...prev, [key]: null }));
                      }
                    }}
                    height="h-11"
                    className="rounded-xl border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                  />
                ))}
              </div>

              {FORM_FIELDS.filter(f => f.col === 2).map(({ key, label, type, required }) => (
                <div key={key} className="flex flex-col gap-1.5" style={{ gridColumn: "span 2" }}>
                  {type === "textarea" ? (
                    <>
                      <label className="text-[11px] font-bold tracking-[0.9px] uppercase text-slate-400">
                        {label} {required && <span className="ml-1 text-[var(--danger)]">*</span>}
                      </label>
                      <textarea
                        rows={2}
                        value={formData[key]}
                        onChange={e => {
                          setFormData({ ...formData, [key]: e.target.value });
                          if (errors[key]) {
                            setErrors(prev => ({ ...prev, [key]: null }));
                          }
                        }}
                        className={`${fieldCls} resize-none ${errors[key] ? "border-[var(--danger)] focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]" : ""}`}
                        required={required}
                      />
                      {errors[key] && (
                        <p className="mt-1 text-sm text-[var(--danger)]">
                          {errors[key]}
                        </p>
                      )}
                    </>
                  ) : (
                    <Input
                      label={label}
                      type={type}
                      value={formData[key]}
                      error={errors[key]}
                      onChange={e => {
                        let val = e.target.value;
                        if (key === "gstNumber") {
                          val = val.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 15);
                        }
                        setFormData({ ...formData, [key]: val });
                        if (errors[key]) {
                          setErrors(prev => ({ ...prev, [key]: null }));
                        }
                      }}
                      height="h-11"
                      className="rounded-xl border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                    />
                  )}
                </div>
              ))}

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <Button
                  text="Cancel"
                  variant="danger"
                  icon={<X size={16} />}
                  iconPosition="left"
                  height="h-[40px]"
                  width="w-auto"
                  className="px-5"
                  onClick={() => setIsModalOpen(false)}
                />
                <Button
                  text={editingCustomer ? "Save Changes" : "Create Record"}
                  icon={<Check size={16} />}
                  iconPosition="left"
                  height="h-[40px]"
                  width="w-auto"
                  className="px-6"
                  loading={saving}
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

export default Customers;