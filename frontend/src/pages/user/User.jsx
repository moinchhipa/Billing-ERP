import { useState, useEffect, useRef } from "react";
import apiFetch from "../../api/api";
import Loader from "../../components/ui/Loader";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useModal } from "../../context/ModalContext";
import {
  Mail,
  Check,
  Users,
  User as UserIcon,
  Calendar,
  Camera,
  Upload,
  ChevronDown,
} from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";

/* ─── Constants ─── */

const getAvatarColor = (name = "") => {
  const colors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-violet-500",
  ];
  return colors[name.charCodeAt(0) % colors.length];
};

const getInitials = (name = "") => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

/* ─── Main Component ─── */

const User = () => {
  const { confirm } = useModal();
  const [users, setUsers]               = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [formData, setFormData]       = useState({ name: "", email: "", phone: "", userType: "", gender: "Not Specified", dob: "" });
  const [saving, setSaving]           = useState(false);
  const [refreshLogs, setRefreshLogs] = useState(0);
  const fileInputRef = useRef(null);

  const fetchData = async () => {
    try {
      const response = await apiFetch("/api/users", { method: "GET" });
      const result = await response.json();
      setUsers(result.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (users.length > 0 && !selectedUser) {
      selectUser(users[0]);
    }
  }, [users]);

  const selectUser = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      userType: user.userType,
      gender: "Not Specified",
      dob: "",
    });
  };

  const handleUpdate = async () => {
    if (!selectedUser) return;
    if (!(await confirm("Save changes for this user?"))) return;
    try {
      setSaving(true);
      await apiFetch(`/api/users/${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          userType: formData.userType,
        }),
      });
      fetchData();
      setRefreshLogs((prev) => prev + 1);
    } catch (error) {
      console.error("Update failed", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <MainLayout>
        <Loader text="Loading Members..." />
      </MainLayout>
    );

  return (
    <MainLayout>
      <div className="w-full font-['DM_Sans',sans-serif] mt-4 pb-12">
        <div className="max-w-[1000px] mx-auto">
          


          {/* General Data Card */}
          {selectedUser && (
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-3xl p-6 sm:p-8 shadow-sm">
              
              {/* Header block */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-lg font-black text-[var(--text-primary)]">
                    General Data
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] font-medium mt-1">
                    Master your identity specs and personal information.
                  </p>
                </div>
                
                 {/* Accent Icon right */}
                <div className="w-10 h-10 rounded-2xl bg-[var(--primary-soft)] flex items-center justify-center border border-[var(--primary-light)]/20">
                  <UserIcon className="text-[var(--primary)]" size={18} />
                </div>
              </div>

              {/* Profile Avatar Box */}
              <div className="p-5 bg-[var(--surface-secondary)]/50 border border-[var(--border-light)] rounded-2xl mb-8">
                <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Profile Avatar
                </p>
                
                <div className="flex flex-col sm:flex-row items-center gap-6 mt-4">
                  {/* Left avatar circle */}
                  <div className="relative shrink-0">
                    <div className="w-20 h-20 rounded-full bg-[var(--primary-soft)]/60 border border-[var(--primary-light)]/30 flex items-center justify-center text-[var(--primary)] text-2xl font-black">
                      {getInitials(formData.name)}
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[var(--primary)] hover:shadow-lg transition-all cursor-pointer"
                    >
                      <Camera size={14} />
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={() => {}} 
                    />
                  </div>

                  {/* Right description and action */}
                  <div className="flex-1 text-center sm:text-left space-y-3">
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed max-w-[480px]">
                      This avatar will be displayed across the platform representing your account. Use an image under 1MB in JPG, PNG, or SVG format.
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-3 justify-center sm:justify-start">
                      <Button
                        text="Upload New Avatar"
                        icon={<Upload size={14} />}
                        iconPosition="left"
                        variant="secondary"
                        height="h-9"
                        width="w-auto"
                        className="px-4 text-[11px] font-bold border border-slate-200 rounded-xl"
                        onClick={() => fileInputRef.current?.click()}
                      />
                      <span className="text-[10px] text-[var(--text-muted)] font-medium">
                        Recommended: Square image, 512x512px
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Full Name */}
                <div>
                  <Input
                    label="Full Name"
                    required
                    icon={<UserIcon size={18} />}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    height="h-12"
                    className="border-[var(--border)] text-xs text-[var(--text-secondary)]"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block mb-1 ml-2 text-sm font-medium text-[var(--text-primary)]/70">
                    Gender
                  </label>
                  <div className="flex items-center border border-[var(--border)] rounded-2xl px-4 h-12 bg-[var(--surface)] transition-all focus-within:border-[var(--primary)] focus-within:ring-4 focus-within:ring-[var(--primary)]/10">
                    <UserIcon className="mr-3 text-[var(--text-secondary)] shrink-0" size={18} />
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="flex-1 bg-transparent outline-none text-xs text-[var(--text-primary)] appearance-none cursor-pointer"
                    >
                      <option value="Not Specified">Not Specified</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="ml-2 text-[var(--text-muted)] pointer-events-none shrink-0" size={14} />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <Input
                    label="Date of Birth"
                    type="date"
                    icon={<Calendar size={18} />}
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    height="h-12"
                    className="border-[var(--border)] text-xs text-[var(--text-secondary)]"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <Input
                    label="Email Address"
                    required
                    icon={<Mail size={18} />}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    height="h-12"
                    className="border-[var(--border)] text-xs text-[var(--text-secondary)]"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-8 border-t border-[var(--border-light)] pt-6">
                <Button
                  text="Save Changes"
                  icon={<Check size={16} />}
                  iconPosition="left"
                  height="h-[40px]"
                  width="w-auto"
                  className="px-6 bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-hover)] transition-all rounded-xl"
                  loading={saving}
                  onClick={handleUpdate}
                />
              </div>

            </div>
          )}

        </div>
      </div>
    </MainLayout>
  );
};

export default User;