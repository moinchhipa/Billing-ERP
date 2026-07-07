import React, { useEffect, useState } from "react";
import apiFetch from "../../api/api";
import {
  Receipt,
  Hash,
  FileText,
  FileCheck,
  CreditCard,
  BadgeDollarSign,
} from "lucide-react";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";

const FIELDS = [
  { label: "Challan Prefix",   name: "challanPrefix",   icon: Hash,            span: "col-span-1" },
  { label: "Invoice Prefix",   name: "invoicePrefix",   icon: FileText,        span: "col-span-1" },
  { label: "Quotation Prefix", name: "quotationPrefix", icon: FileCheck,       span: "col-span-1" },
  { label: "Tax Type",         name: "taxType",         icon: Receipt,         span: "col-span-1" },
  { label: "Currency",         name: "currency",        icon: BadgeDollarSign, span: "col-span-2" },
];





const BillingSetting = () => {
  const [formData, setFormData]   = useState({});

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch("/api/org/billing-settings", { method: "GET" });
      const result   = await response.json();
      const data     = result.data;
     setFormData(data);
    } catch (err) { console.error("Error fetching billing settings:", err); }
  };





if (Object.keys(formData).length === 0) {
  return <Loader text="Loading billing settings..." />;
}

return (
  <div className="w-full rounded-2xl font-['DM_Sans',sans-serif]">
    <div className="max-w-[1200px] mx-auto">
      <div
        className="
          bg-[var(--surface)]
          border border-slate-100
          rounded-2xl
          shadow-2xl
        "
      >
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <CreditCard
                  size={22}
                  className="text-[var(--primary)]"
                />
              </div>

              <div>
                <h2 className="font-bold text-xl text-slate-900">
                  Billing Settings
                </h2>

                <p className="text-slate-500 text-sm">
                  Payment, invoice and document configuration
                </p>
              </div>
            </div>

          
          </div>

    
        

          {/* Fields */}
          <div className="grid md:grid-cols-2 gap-5">
            {FIELDS.map((field) => {
 const Icon = field.icon;
              return(
              <Input
                key={field.name}
                field={field}
                 label={field.label}
                  disabled={true}
                   icon={<Icon size={18} />}
          height="h-12"
                value={formData[field.name] || ""}
              />)
})}
          </div>

        
         
        </div>
      </div>
    </div>
  </div>
);
};

export default BillingSetting;