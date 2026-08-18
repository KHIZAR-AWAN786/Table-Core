"use client";

import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import StaffCard from "@/components/StaffCard";
import ImageUpload from "@/components/ImageUpload";
import StaffCardModal from "@/components/StaffCardModal";
import {
  fetchStaffProfiles,
  toggleStaffActiveStatus,
  updateStaffProfile,
  uploadStaffAvatar,
  deleteStaffAvatar,
} from "@/lib/staff";
import { fetchAttendanceByDate, getFormattedTodayDate } from "@/lib/attendance";
import { StaffProfile, StaffAttendance, StaffRole } from "@/types/auth";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

function StaffManagementContent() {
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<StaffAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffProfile | null>(null);
  const [cardStaff, setCardStaff] = useState<StaffProfile | null>(null);

  // Form states for Add Staff
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    cnic: "",
    role: "reception" as StaffRole,
  });
  const [addFile, setAddFile] = useState<File | null>(null);

  // Form states for Edit Staff
  const [editFile, setEditFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  // Status & loading states for submissions
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState<string | null>(null);

  const todayStr = getFormattedTodayDate();

  const loadStaffData = async () => {
    setLoading(true);
    try {
      const [profiles, attendance] = await Promise.all([
        fetchStaffProfiles(),
        fetchAttendanceByDate(todayStr),
      ]);
      setStaffList(profiles);
      setTodayAttendance(attendance);
    } catch (err) {
      console.error("Failed to load staff list:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, []);

  const handleToggleActive = async (staff: StaffProfile) => {
    const newStatus = !staff.is_active;
    const { success, error } = await toggleStaffActiveStatus(staff.id, newStatus);
    if (success) {
      setStaffList((prev) =>
        prev.map((s) => (s.id === staff.id ? { ...s, is_active: newStatus } : s))
      );
    } else {
      alert(`Failed to update status: ${error?.message || "Unknown error"}`);
    }
  };

  // ADD NEW STAFF SUBMIT
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!formData.full_name.trim() || !formData.email.trim() || !formData.password.trim()) {
      setFormError("Full Name, Email, and Password are required.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStep("Creating staff account...");

    try {
      // 1. Create account & profile via server API
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setFormError(result.error || "Failed to create staff account.");
        setIsSubmitting(false);
        setSubmitStep(null);
        return;
      }

      const newStaffId = result.profile?.id || result.user?.id;

      // 2. If photo was selected, upload it after staff creation
      if (addFile && newStaffId) {
        setSubmitStep("Uploading profile photo...");
        const { avatarUrl, error: uploadErr } = await uploadStaffAvatar(newStaffId, addFile);
        if (uploadErr) {
          console.error("Photo upload failed after creation:", uploadErr);
          setFormError(`Staff created, but photo upload failed: ${uploadErr.message}`);
        }
      }

      setFormSuccess("Staff account created successfully!");
      setFormData({
        full_name: "",
        email: "",
        password: "",
        phone: "",
        cnic: "",
        role: "reception",
      });
      setAddFile(null);
      await loadStaffData();

      setTimeout(() => {
        setShowAddModal(false);
        setFormSuccess(null);
      }, 1200);
    } catch (err: any) {
      setFormError(err.message || "Failed to submit server request.");
    } finally {
      setIsSubmitting(false);
      setSubmitStep(null);
    }
  };

  // EDIT STAFF SUBMIT
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;
    setFormError(null);
    setFormSuccess(null);

    setIsSubmitting(true);
    setSubmitStep("Updating staff details...");

    try {
      // 1. Handle Photo Removal if requested
      if (removePhoto) {
        setSubmitStep("Removing current photo...");
        const { success: delOk, error: delErr } = await deleteStaffAvatar(
          selectedStaff.id,
          selectedStaff.avatar_url
        );
        if (!delOk) {
          console.error("Failed to delete photo:", delErr);
        } else {
          selectedStaff.avatar_url = null;
        }
      }
      // 2. Handle Photo Upload if new file selected
      else if (editFile) {
        setSubmitStep("Uploading new profile photo...");
        const { avatarUrl, error: uploadErr } = await uploadStaffAvatar(selectedStaff.id, editFile);
        if (uploadErr) {
          setFormError(`Profile updated, but photo upload failed: ${uploadErr.message}`);
        } else {
          selectedStaff.avatar_url = avatarUrl;
        }
      }

      // 3. Update staff details
      setSubmitStep("Saving updates...");
      const { success, error } = await updateStaffProfile(selectedStaff.id, {
        full_name: selectedStaff.full_name,
        role: selectedStaff.role,
        phone: selectedStaff.phone,
        cnic: selectedStaff.cnic,
        email: selectedStaff.email,
      });

      if (success) {
        setFormSuccess("Staff profile updated successfully!");
        setEditFile(null);
        setRemovePhoto(false);
        await loadStaffData();
        setTimeout(() => {
          setShowEditModal(false);
          setFormSuccess(null);
        }, 1000);
      } else {
        setFormError(error?.message || "Failed to update profile.");
      }
    } catch (err: any) {
      setFormError(err.message || "Failed to update staff member.");
    } finally {
      setIsSubmitting(false);
      setSubmitStep(null);
    }
  };

  // Filtered staff list
  const filteredStaff = staffList.filter((staff) => {
    const matchesSearch =
      staff.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (staff.email && staff.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (staff.phone && staff.phone.includes(searchQuery));

    const matchesRole = roleFilter === "ALL" || staff.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout>
      <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl">
          <div>
            <span className="text-xs text-emerald-400 font-black tracking-widest uppercase flex items-center gap-1.5 mb-1">
              <Users className="w-4 h-4 text-emerald-400" />
              STAFF DIRECTORY & RBAC CONTROL
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
              STAFF MANAGEMENT
            </h1>
            <p className="text-xs text-stone-400 mt-1">
              Manage restaurant personnel accounts, profile avatars, roles, and access status
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={loadStaffData}
              disabled={loading}
              className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all border border-stone-700 cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh List
            </button>

            <button
              onClick={() => {
                setFormError(null);
                setFormSuccess(null);
                setAddFile(null);
                setShowAddModal(true);
              }}
              className="py-2.5 px-5 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              ADD NEW STAFF
            </button>
          </div>
        </div>

        {/* Filter & Search Controls */}
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by staff name, email, phone..."
              className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold text-white placeholder-stone-600 focus:outline-none transition-colors"
            />
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1 bg-stone-950 p-1.5 rounded-2xl border border-stone-800 overflow-x-auto w-full md:w-auto">
            {["ALL", "admin", "reception", "kitchen"].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`py-1.5 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  roleFilter === role
                    ? "bg-[#B32B20] text-white shadow-md"
                    : "text-stone-400 hover:text-white"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* STAFF DIRECTORY CARD GRID */}
        {loading ? (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-16 text-center text-stone-400 font-bold animate-pulse text-xs">
            Loading staff directory...
          </div>
        ) : staffList.length === 0 ? (
          /* Empty state: No staff in system */
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-2xl space-y-4">
            <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white uppercase tracking-wider">
                No Staff Members
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Add your first staff member to start managing your restaurant team.
              </p>
            </div>
            <button
              onClick={() => {
                setFormError(null);
                setFormSuccess(null);
                setAddFile(null);
                setShowAddModal(true);
              }}
              className="py-3 px-6 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              ADD NEW STAFF
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          /* Empty state: Search filter no results */
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-2xl space-y-2">
            <Search className="w-10 h-10 text-stone-600 mx-auto mb-2" />
            <h3 className="text-base font-extrabold text-stone-300 uppercase">
              No staff members match your search.
            </h3>
            <p className="text-xs text-stone-500">
              Try adjusting your search query or role filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setRoleFilter("ALL");
              }}
              className="mt-3 py-2 px-4 bg-stone-800 text-stone-300 hover:text-white rounded-xl text-xs font-bold uppercase"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* RESPONSIVE CARD GRID: 3 per row desktop, 2 tablet, 1 mobile */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStaff.map((staff) => {
              const todayRecord = todayAttendance.find((a) => a.staff_id === staff.id);

              return (
                <StaffCard
                  key={staff.id}
                  staff={staff}
                  todayAttendance={todayRecord?.status}
                  onEdit={(selected) => {
                    setSelectedStaff(selected);
                    setEditFile(null);
                    setRemovePhoto(false);
                    setFormError(null);
                    setFormSuccess(null);
                    setShowEditModal(true);
                  }}
                  onToggleStatus={handleToggleActive}
                  onViewStaffCard={(s) => setCardStaff(s)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: ADD NEW STAFF */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <h2 className="text-lg font-black uppercase text-white tracking-wider flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-400" />
                Add New Staff Member
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                disabled={isSubmitting}
                className="p-1.5 bg-stone-800 text-stone-400 hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-950/80 border border-red-800 text-red-200 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-200 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              {/* IMAGE UPLOAD SECTION */}
              <ImageUpload
                selectedFile={addFile}
                onFileSelect={setAddFile}
                staffName={formData.full_name || "New Staff"}
                disabled={isSubmitting}
              />

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="e.g. Tariq Mehmood"
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={isSubmitting}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="staff@tablecore.com"
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    Login Password *
                  </label>
                  <input
                    type="password"
                    required
                    disabled={isSubmitting}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    disabled={isSubmitting}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+92 300 1234567"
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    CNIC (Sensitive)
                  </label>
                  <input
                    type="text"
                    disabled={isSubmitting}
                    value={formData.cnic}
                    onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                    placeholder="35201-XXXXXXX-X"
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  System Role *
                </label>
                <select
                  disabled={isSubmitting}
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as StaffRole })}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none uppercase font-bold"
                >
                  <option value="reception">Reception</option>
                  <option value="kitchen">Kitchen</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowAddModal(false)}
                  className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold uppercase rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 px-6 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black uppercase rounded-xl shadow-lg cursor-pointer flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {submitStep || "Uploading / Saving..."}
                    </>
                  ) : (
                    "Save Staff Member"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT STAFF */}
      {showEditModal && selectedStaff && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <h2 className="text-lg font-black uppercase text-white tracking-wider flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                Edit Staff Member
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                disabled={isSubmitting}
                className="p-1.5 bg-stone-800 text-stone-400 hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-950/80 border border-red-800 text-red-200 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-200 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-semibold">
              {/* EDIT IMAGE UPLOAD SECTION */}
              <ImageUpload
                currentAvatarUrl={removePhoto ? null : selectedStaff.avatar_url}
                selectedFile={editFile}
                onFileSelect={(file) => {
                  setEditFile(file);
                  setRemovePhoto(false);
                }}
                onRemovePhoto={() => {
                  setRemovePhoto(true);
                  setEditFile(null);
                }}
                staffName={selectedStaff.full_name}
                disabled={isSubmitting}
              />

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={selectedStaff.full_name}
                  onChange={(e) => setSelectedStaff({ ...selectedStaff, full_name: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    disabled={isSubmitting}
                    value={selectedStaff.email || ""}
                    onChange={(e) => setSelectedStaff({ ...selectedStaff, email: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 uppercase tracking-wider mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    disabled={isSubmitting}
                    value={selectedStaff.phone || ""}
                    onChange={(e) => setSelectedStaff({ ...selectedStaff, phone: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  CNIC (Protected Admin Edit)
                </label>
                <input
                  type="text"
                  disabled={isSubmitting}
                  value={selectedStaff.cnic || ""}
                  onChange={(e) => setSelectedStaff({ ...selectedStaff, cnic: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  Role
                </label>
                <select
                  disabled={isSubmitting}
                  value={selectedStaff.role}
                  onChange={(e) => setSelectedStaff({ ...selectedStaff, role: e.target.value as StaffRole })}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none uppercase font-bold"
                >
                  <option value="reception">Reception</option>
                  <option value="kitchen">Kitchen</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowEditModal(false)}
                  className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold uppercase rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 px-6 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black uppercase rounded-xl shadow-lg cursor-pointer flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {submitStep || "Saving..."}
                    </>
                  ) : (
                    "Update Details"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: STAFF CARD & QR CODE PREVIEW */}
      {cardStaff && (
        <StaffCardModal staff={cardStaff} onClose={() => setCardStaff(null)} />
      )}
    </AdminLayout>
  );
}

export default function StaffManagementPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <StaffManagementContent />
    </ProtectedRoute>
  );
}
