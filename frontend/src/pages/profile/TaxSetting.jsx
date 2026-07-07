import React, { useEffect, useState } from "react";
import apiFetch from "../../api/api";
import {
  ShieldCheck,
  FileDigit,
  CreditCard,
  Building,
  BadgeCheck
} from "lucide-react";

import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";

const FIELDS = [
  { label: "GST Number",    name: "gstNumber",    icon: FileDigit,   },
  { label: "PAN Number",    name: "panNumber",    icon: CreditCard,  },
  { label: "MSME Number",   name: "msmeNumber",   icon: Building,    },
  { label: "Udhyam Number", name: "udhyamNumber", icon: BadgeCheck, },
];





const TaxSetting = () => {
  const [formData, setFormData]   = useState({});

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const response = await apiFetch("/api/org/tax-details", { method: "GET" });
      const result   = await response.json();
      const data     = result.data;
      setFormData(data);
    } catch (err) { console.error("Error fetching tax settings:", err); }
  };







if (Object.keys(formData).length === 0) {
  return <Loader text="Loading tax details..." />;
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
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
              <ShieldCheck
                size={22}
                className="text-[var(--primary)]"
              />
            </div>

            <div>
              <h2 className="font-bold text-xl text-slate-900">
                Tax & Registration
              </h2>

              <p className="text-slate-500 text-sm">
                GST, PAN, MSME and registration information
              </p>
            </div>
          </div>

          {/* Fields */}
          <div className="grid md:grid-cols-2 gap-5">
            {FIELDS.map((field) => {
              const Icon = field.icon;

              return (
                <Input
                  key={field.name}
                  label={field.label}
                  disabled
                  icon={<Icon size={18} />}
                  height="h-12"
                  value={formData[field.name] || ""}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default TaxSetting;