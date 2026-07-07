import React, { useState } from "react";
import { X, Check, UserPlus } from "lucide-react";
import apiFetch from "../../api/api";
import Button from "../ui/Button";
import Input from "../ui/Input";

const FORM_FIELDS = [
  { key: "name",           label: "Customer Name",    type: "text",     required: true,  col: 1 },
  { key: "companyName",    label: "Company Name",     type: "text",     required: false, col: 1 },
  { key: "email",          label: "Email Address",    type: "email",    required: false, col: 1 },
  { key: "phone",          label: "Phone Number",     type: "tel",      required: true,  col: 1 },
  { key: "billingAddress", label: "Billing Address",  type: "textarea", required: true,  col: 2 },
  { key: "gstNumber",      label: "Tax / GST Number", type: "text",     required: false, col: 2 },
];

const fieldCls = "w-full border border-slate-100 bg-slate-50 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-300 outline-none focus:border-[var(--primary)] focus:bg-white focus:shadow-[0_0_0_3px_#e0e7ff] transition-all";

const AddCustomerModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "", companyName: "", email: "", phone: "", billingAddress: "", gstNumber: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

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
      const res = await apiFetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (res.ok && result.data) {
        onSuccess(result.data);
        onClose();
      } else {
        setErrors({ name: result.message || "Failed to create customer" });
      }
    } catch (e) {
      console.error(e);
      setErrors({ name: "Server error occurred" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--surface)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-left">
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
                  Add New Customer
                </h3>
                <p className="text-[11px] text-blue-300 mt-0.5">
                  Fill in the customer details
                </p>
              </div>
            </div>
            <Button
              onClick={onClose}
              icon={<X size={16} />}
              width="w-8"
              height="h-8"
              variant="ghost"
              className="bg-white/[0.08] hover:bg-white/[0.16] text-slate-300 hover:text-white rounded-xl active:scale-95 border-none"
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
              onClick={onClose}
              type="button"
            />
            <Button
              text="Create Record"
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
  );
};

export default AddCustomerModal;
