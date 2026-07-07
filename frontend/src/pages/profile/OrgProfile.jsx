import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import apiFetch from "../../api/api";
import { useModal } from "../../context/ModalContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";

import {
  Building2,
  Mail,
  Briefcase,
  Sparkles,
  Pencil,
  X,
  Check,
} from "lucide-react";

const FIELDS = [
  {
    label: "Organization Name",
    name: "name",
    key: "name",
    icon: Building2,
    span: 2,
  },
  { label: "Email Address", name: "email", key: "email", icon: Mail, span: 1 },
  {
    label: "Business Type",
    name: "businessType",
    key: "bussiness_type",
    icon: Briefcase,
    span: 1,
  },
  {
    label: "Tagline",
    name: "tagline",
    key: "tagline",
    icon: Sparkles,
    span: 2,
  },
];

const FieldCard = ({ field, value, isEditing, onChange }) => {
  const Icon = field.icon;

  return (
    <div className={field.span === 2 ? "md:col-span-2" : ""}>
      <Input
        name={field.name}
        label={field.label}
        value={value}
        onChange={onChange}
        disabled={!isEditing}
        icon={<Icon size={18} />}
        height="h-12"
      />
    </div>
  );
};

/* ─── Main Component ─── */
const OrgProfile = () => {
  const { alert, confirm } = useModal();
  const [profileData, setProfileData] = useState(() => {
    const cached = Cookies.get("orgProfile");
    if (cached && cached !== "undefined") {
      try { return JSON.parse(cached); } catch { Cookies.remove("orgProfile"); }
    }
    return {};
  });
  const [formData, setFormData] = useState(() => {
    const cached = Cookies.get("orgProfile");
    if (cached && cached !== "undefined") {
      try { return JSON.parse(cached); } catch { return {}; }
    }
    return {};
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const response = await apiFetch("/api/org/profile", { method: "GET" });
      const result = await response.json();
      const data = result.data;
      setProfileData(data);
      setFormData(data);
      Cookies.set("orgProfile", JSON.stringify(data), {
        expires: 7,
        sameSite: "strict",
      });
    } catch (err) {
      console.log("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setFormData(profileData);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!(await confirm("Are you sure you want to save these changes?"))) return;
    try {
      setLoading(true);
      const response = await apiFetch(`/api/org/profile/${formData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Failed to update profile");
      await fetchData();
      setIsEditing(false);
      await alert("Profile updated successfully");
    } catch (err) {
      console.log("Update Error:", err);
      await alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!formData) return <Loader text="Loading Profile..." />;

  return (
    <div className="w-full  rounded-2xl  font-['DM_Sans',sans-serif]">
      <div className="max-w-[1200px] mx-auto ">
        {/* Main Organization Card */}
        <div className="bg-[var(--surface)] border border-slate-100 rounded-2xl shadow-2xl ">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--info-bg)] flex items-center justify-center">
                  <Building2 size={22} className="text-[var(--info)]" />
                </div>

                <div>
                  <h2 className="font-bold text-xl text-[var(--text-primary)]">
                    Organization Information
                  </h2>

                  <p className="text-[var(--text-secondary)] text-sm">
                    Basic details about your organization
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
              {FIELDS.map((field) => (
                <FieldCard
                  key={field.name}
                  field={field}
                  value={formData[field.name] || formData[field.key] || ""}
                  isEditing={isEditing}
                  onChange={handleChange}
                />
              ))}
            </div>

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

export default OrgProfile;
