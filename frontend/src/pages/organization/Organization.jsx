import React, { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Edit2,
  Check,
  X,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import apiFetch from "../../api/api";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

const Organization = () => {
  const [profileData, setProfileData] = useState(null);
  const [orgData, setOrgData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [profileForm, setProfileForm] = useState({ name: "", tagline: "", businessType: "", email: "" });
  const [addressForm, setAddressForm] = useState({ addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", country: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, addressRes] = await Promise.all([
        apiFetch("/api/org/profile"),
        apiFetch("/api/org/address")
      ]);

      const profileResult = await profileRes.json();
      const addressResult = await addressRes.json();

      setProfileData(profileResult.data);
      setOrgData(addressResult.data);
    } catch (error) {
      console.log("Error fetching org data", error);
    } finally {
      setLoading(false);
    }
  };

  const openProfileModal = () => {
    setProfileForm({
      name: profileData?.name || "",
      tagline: profileData?.tagline || "",
      businessType: profileData?.businessType || "",
      email: profileData?.email || "",
    });
    setIsProfileModalOpen(true);
  };

  const openAddressModal = () => {
    setAddressForm({
      addressLine1: orgData?.addressLine1 || "",
      addressLine2: orgData?.addressLine2 || "",
      city: orgData?.city || "",
      state: orgData?.state || "",
      pincode: orgData?.pincode || "",
      country: orgData?.country || "",
    });
    setIsAddressModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch(`/api/org/profile/${profileData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm)
      });
      if (res.ok) {
        setIsProfileModalOpen(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch(`/api/org/address/${orgData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressForm)
      });
      if (res.ok) {
        setIsAddressModalOpen(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col gap-1 py-3 border-b border-[var(--border-light)] last:border-0">
      <span className="text-[11px] font-bold tracking-[0.9px] uppercase text-[var(--text-muted)]">
        {label}
      </span>
      <span className="text-[14px] font-medium text-[var(--text-primary)]">
        {value || <span className="italic opacity-60">Not specified</span>}
      </span>
    </div>
  );

  return (
    <MainLayout>
      <div className="w-full mb-55 mt-4 font-['DM_Sans',sans-serif]">
        <div className="max-w-[1200px] mx-auto space-y-6">

          {/* ── Page Header ── */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                <Building2 size={24} className="text-[var(--info)]" />
              </div>
              <div>
                <h1 className="text-[20px] font-bold text-[var(--text-primary)] leading-tight">Organization Profile</h1>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Manage your company's details, address, and branding.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--success-bg)] border border-[var(--success)]/20 rounded-lg">
                <ShieldCheck size={16} className="text-[var(--success)]" />
                <span className="text-[12px] font-bold text-[var(--success)]">Verified Details</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 text-[var(--text-muted)] gap-2 text-sm">
              <Loader2 size={18} className="animate-spin" /> Loading organization details…
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Profile Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-sm relative overflow-hidden flex flex-col">
                <div className="p-6 flex items-center justify-between border-b border-[var(--border-light)]">
                  <div className="flex items-center gap-3">
                    <Building2 size={20} className="text-[var(--info)]" />
                    <h2 className="text-[16px] font-bold text-[var(--text-primary)]">Company Details</h2>
                  </div>
                  <Button
                    text="Edit"
                    icon={<Edit2 size={14} />}
                    variant="ghost"
                    height="h-8"
                    width="w-auto"
                    className="text-[var(--info)] px-3 text-xs"
                    onClick={openProfileModal}
                  />
                </div>
                
                <div className="p-6 flex-1">
                  <div className="flex items-center gap-4 mb-6">
                    <img 
                      src={profileData?.logoUrl || "https://ui-avatars.com/api/?name=Company"} 
                      alt="Logo" 
                      className="w-16 h-16 rounded-xl border border-[var(--border-light)] shadow-sm object-cover" 
                    />
                    <div>
                      <h3 className="text-[18px] font-bold text-[var(--text-primary)]">{profileData?.name}</h3>
                      <p className="text-[13px] text-[var(--text-secondary)] italic">"{profileData?.tagline || "No tagline"}"</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <InfoRow label="Business Type" value={profileData?.businessType} />
                    <InfoRow label="Email Address" value={profileData?.email} />
                    <InfoRow label="Created On" value={profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : ""} />
                    <InfoRow label="Last Updated" value={profileData?.updatedAt ? new Date(profileData.updatedAt).toLocaleDateString() : ""} />
                  </div>
                </div>
                <div className="h-1 bg-gradient-to-r from-[var(--info)]/20 via-[var(--success)]/20 to-[var(--info)]/20" />
              </div>

              {/* Address Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-sm relative overflow-hidden flex flex-col">
                <div className="p-6 flex items-center justify-between border-b border-[var(--border-light)]">
                  <div className="flex items-center gap-3">
                    <MapPin size={20} className="text-[var(--warning)]" />
                    <h2 className="text-[16px] font-bold text-[var(--text-primary)]">Registered Address</h2>
                  </div>
                  <Button
                    text="Edit"
                    icon={<Edit2 size={14} />}
                    variant="ghost"
                    height="h-8"
                    width="w-auto"
                    className="text-[var(--info)] px-3 text-xs"
                    onClick={openAddressModal}
                  />
                </div>
                
                <div className="p-6 flex-1 space-y-1">
                  <InfoRow label="Address Line 1" value={orgData?.addressLine1} />
                  <InfoRow label="Address Line 2" value={orgData?.addressLine2} />
                  <div className="grid grid-cols-2 gap-4">
                    <InfoRow label="City" value={orgData?.city} />
                    <InfoRow label="State" value={orgData?.state} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <InfoRow label="Pincode" value={orgData?.pincode} />
                    <InfoRow label="Country" value={orgData?.country} />
                  </div>
                </div>
                <div className="h-1 bg-gradient-to-r from-[var(--warning)]/20 via-[var(--danger)]/20 to-[var(--warning)]/20" />
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Profile Edit Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[var(--surface)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="bg-[var(--primary)] px-7 py-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Company Details</h3>
              <button onClick={() => setIsProfileModalOpen(false)} className="text-slate-300 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              <Input label="Company Name" type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
              <Input label="Tagline" type="text" value={profileForm.tagline} onChange={e => setProfileForm({...profileForm, tagline: e.target.value})} />
              <Input label="Business Type" type="text" value={profileForm.businessType} onChange={e => setProfileForm({...profileForm, businessType: e.target.value})} />
              <Input label="Email Address" type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} />
              
              <div className="pt-4 flex justify-end gap-2">
                <Button text="Cancel" variant="danger" className="px-5" onClick={() => setIsProfileModalOpen(false)} width="w-auto" height="h-[40px]" />
                <Button text="Save Changes" type="submit" loading={saving} className="px-6" width="w-auto" height="h-[40px]" />
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Address Edit Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[var(--surface)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="bg-[var(--primary)] px-7 py-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Address</h3>
              <button onClick={() => setIsAddressModalOpen(false)} className="text-slate-300 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveAddress} className="p-6 space-y-4">
              <Input label="Address Line 1" type="text" required value={addressForm.addressLine1} onChange={e => setAddressForm({...addressForm, addressLine1: e.target.value})} />
              <Input label="Address Line 2" type="text" value={addressForm.addressLine2} onChange={e => setAddressForm({...addressForm, addressLine2: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" type="text" required value={addressForm.city} onChange={e => setAddressForm({...addressForm, city: e.target.value})} />
                <Input label="State" type="text" required value={addressForm.state} onChange={e => setAddressForm({...addressForm, state: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Pincode" 
                  type="text" 
                  required 
                  value={addressForm.pincode} 
                  onChange={e => {
                    // Limit to 6 digits
                    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setAddressForm({...addressForm, pincode: val});
                  }} 
                />
                <Input label="Country" type="text" required value={addressForm.country} onChange={e => setAddressForm({...addressForm, country: e.target.value})} />
              </div>
              
              <div className="pt-4 flex justify-end gap-2">
                <Button text="Cancel" variant="danger" className="px-5" onClick={() => setIsAddressModalOpen(false)} width="w-auto" height="h-[40px]" />
                <Button text="Save Changes" type="submit" loading={saving} className="px-6" width="w-auto" height="h-[40px]" />
              </div>
            </form>
          </div>
        </div>
      )}

    </MainLayout>
  );
};

export default Organization;