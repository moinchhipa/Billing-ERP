import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import apiFetch from "../../api/api";
import { useModal } from "../../context/ModalContext";
import {
  MapPin, Globe, Map, Navigation,
  Pencil, X, Check
} from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";

const FIELDS = [
  { label: "City",         name: "city",        key: "city",        icon: Navigation, span: "col-span-1" },
  { label: "State",        name: "state",       key: "state",       icon: Map,        span: "col-span-1" },
  { label: "Country",      name: "country",     key: "country",     icon: Globe,      span: "col-span-1" },
  { label: "Full Address", name: "fullAddress", key: "fullAddress", icon: MapPin,     span: "col-span-2" },
];



const OrgAddress = () => {
  const { alert, confirm } = useModal();
  const [address, setAddress]     = useState(() => {
    const cached = Cookies.get("orgAddress");
    if (cached) {
      try { return JSON.parse(cached); } catch { Cookies.remove("orgAddress"); }
    }
    return null;
  });
  const [formData, setFormData]   = useState(() => {
    const cached = Cookies.get("orgAddress");
    if (cached) {
      try { return JSON.parse(cached); } catch { return {}; }
    }
    return {};
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading]     = useState(false);

  const fetchData = async () => {
    try {
      const response = await apiFetch("/api/org/address", { method: "GET" });
      const result   = await response.json();
      const data     = result.data;
      setAddress(data); setFormData(data);
      Cookies.set("orgAddress", JSON.stringify(data), { expires: 7, sameSite: "strict" });
    } catch (err) { console.log("Error fetching address:", err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => { setFormData(address); setIsEditing(false); };

  const handleSave = async () => {
    if (!(await confirm("Are you sure you want to save these changes?"))) return;
    try {
      setLoading(true);
      const response = await apiFetch(`/api/org/address/${formData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update address");
      await fetchData(); setIsEditing(false); await alert("Address updated successfully");
    } catch (err) { console.log("Update Error:", err); await alert(err.message); }
    finally { setLoading(false); }
  };

  if (!formData) return (
   <Loader text="Loading Address..." />
  );

 return (
  <div className="w-full rounded-2xl font-['DM_Sans',sans-serif]">
    <div className="max-w-[1200px] mx-auto">
      <div className="bg-[var(--surface)] border border-slate-100 rounded-2xl shadow-2xl"
      >
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <MapPin
                  size={22}
                  className="text-[var(--primary)]"
                />
              </div>

              <div>
                <h2 className="font-bold text-xl text-slate-900">
                  Organization Address
                </h2>

                <p className="text-slate-500 text-sm">
                  Registered office address and contact details
                </p>
              </div>
            </div>

            {!isEditing ? (
              <Button
                text="Edit"
                icon={<Pencil size={16} />}
                iconPosition="left"
                height="h-[40px]"
                width="w-auto"
                onClick={() => setIsEditing(true)}
                className="px-6"
              />
            ) : (
              <Button
                text="Cancel"
                variant="danger"
                icon={<X size={16} />}
                iconPosition="left"
                height="h-[40px]"
                width="w-auto"
                className="px-6"
                onClick={handleCancel}
              />
            )}
          </div>

          {/* Fields */}
          <div className="grid md:grid-cols-2 gap-5">
            {FIELDS.map((field) => {
              const Icon = field.icon;

              return (
                <div
                  key={field.name}
                  className={
                    field.name === "fullAddress"
                      ? "md:col-span-2"
                      : ""
                  }
                >
                  <Input
                    name={field.name}
                    label={field.label}
                    value={
                      formData[field.name] ||
                      formData[field.key] ||
                      ""
                    }
                    onChange={handleChange}
                    disabled={!isEditing}
                    icon={<Icon size={18} />}
                    height="h-12"
                  />
                </div>
              );
            })}
          </div>

          {/* Save Button */}
          {isEditing && (
            <div className="mt-8 flex justify-end">
              <Button
                text="Save Changes"
                icon={<Check size={16} />}
                iconPosition="left"
                width="w-auto"
                height="h-11"
                loading={loading}
                onClick={handleSave}
                className="px-6"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
};

export default OrgAddress;