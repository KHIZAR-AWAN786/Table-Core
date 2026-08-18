"use client";

import React, { useState, useEffect } from "react";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import StaffAvatar from "@/components/StaffAvatar";
import ImageUpload from "@/components/ImageUpload";
import StaffCardModal from "@/components/StaffCardModal";
import {
  fetchStaffProfileById,
  updateStaffProfile,
  toggleStaffActiveStatus,
  uploadStaffAvatar,
  deleteStaffAvatar,
} from "@/lib/staff";
import { fetchAttendanceByStaff } from "@/lib/attendance";
import { StaffProfile, StaffAttendance, StaffRole } from "@/types/auth";
import {
  User,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  UserX,
  ArrowLeft,
  Edit,
  Power,
  RefreshCw,
  AlertCircle,
  X,
  Lock,
  QrCode,
} from "lucide-react";

function StaffDetailPageContent() {
  const params = useParams();
  const pathname = usePathname();
  const staffId = (params?.id as string) || pathname?.split("/").pop() || "";

  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<StaffAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCardModal, setShowCardModal] = useState(false);

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState<Partial<StaffProfile>>({});
  const [editFile, setEditFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = async () => {
    if (!staffId) return;
    setLoading(true);
    try {
      const [profileData, attendanceData] = await Promise.all([
        fetchStaffProfileById(staffId),
        fetchAttendanceByStaff(staffId),
      ]);
      setStaff(profileData);
      setAttendanceRecords(attendanceData);
      if (profileData) {
        setEditForm(profileData);
      }
    } catch (err) {
      console.error("Error fetching staff details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [staffId]);

  const handleToggleStatus = async () => {
    if (!staff) return;
    const newStatus = !staff.is_active;
    const { success, error } = await toggleStaffActiveStatus(staff.id, newStatus);
    if (success) {
      setStaff((prev) => (prev ? { ...prev, is_active: newStatus } : null));
    } else {
      alert(`Error updating status: ${error?.message}`);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;
    setFormError(null);

    setIsSubmitting(true);
    setSubmitStep("Saving updates...");

    try {
      if (removePhoto) {
        setSubmitStep("Removing photo...");
        await deleteStaffAvatar(staff.id, staff.avatar_url);
      } else if (editFile) {
        setSubmitStep("Uploading new avatar...");
        await uploadStaffAvatar(staff.id, editFile);
      }

      const { success, error } = await updateStaffProfile(staff.id, {
        full_name: editForm.full_name,
        role: editForm.role,
        phone: editForm.phone,
        cnic: editForm.cnic,
        email: editForm.email,
      });

      if (success) {
        setEditFile(null);
        setRemovePhoto(false);
        await loadData();
        setShowEditModal(false);
      } else {
        setFormError(error?.message || "Failed to update profile.");
      }
    } catch (err: any) {
      setFormError(err.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
      setSubmitStep(null);
    }
  };

  // Compute attendance stats
  const totalDaysMarked = attendanceRecords.length;
  const presentDays = attendanceRecords.filter((a) => a.status === "present").length;
  const absentDays = attendanceRecords.filter((a) => a.status === "absent").length;
  const attendanceRate =
    totalDaysMarked > 0 ? ((presentDays / totalDaysMarked) * 100).toFixed(1) : "N/A";

  const joinedDateStr = staff?.created_at
    ? new Date(staff.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "N/A";

  return (
    <AdminLayout>
      <div className="p-4 sm:p-8 space-y-8 max-w-5xl mx-auto">
        {/* Top Return Link */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin/staff"
            className="inline-flex items-center gap-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white rounded-xl text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            Back to Staff Directory
          </Link>

          <button
            onClick={loadData}
            className="p-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 rounded-xl text-xs font-bold cursor-pointer"
            title="Refresh profile"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center text-stone-400 font-bold animate-pulse text-xs">
            Loading complete staff profile...
          </div>
        ) : !staff ? (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center max-w-md mx-auto">
            <UserX className="w-12 h-12 text-stone-600 mx-auto mb-3" />
            <h2 className="text-lg font-black text-white uppercase">Staff Profile Not Found</h2>
            <p className="text-xs text-stone-400 mt-2">
              The requested staff record does not exist or was deleted.
            </p>
            <Link
              href="/admin/staff"
              className="inline-block mt-4 py-2.5 px-5 bg-[#B32B20] text-white text-xs font-extrabold rounded-xl uppercase"
            >
              Return to Directory
            </Link>
          </div>
        ) : (
          <>
            {/* Header Card */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-stone-800 pb-6">
                <div className="flex items-center gap-5">
                  {/* Larger Profile Avatar Section */}
                  <StaffAvatar
                    name={staff.full_name}
                    avatarUrl={staff.avatar_url}
                    role={staff.role}
                    size="xl"
                    className="shadow-2xl border-2 border-stone-700"
                  />

                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
                      {staff.full_name}
                    </h1>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-3 py-1 bg-amber-500/20 text-amber-300 font-black text-xs uppercase rounded-lg border border-amber-500/30">
                        {staff.role}
                      </span>
                      <span
                        className={`px-3 py-1 text-xs font-black uppercase rounded-lg border ${
                          staff.is_active !== false
                            ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                            : "bg-stone-800 text-stone-400 border-stone-700"
                        }`}
                      >
                        {staff.is_active !== false ? "Active Account" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={() => setShowCardModal(true)}
                    className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-xl text-xs font-extrabold uppercase transition-all border border-stone-700 cursor-pointer flex items-center gap-2"
                    title="Download or Print Employee ID Card"
                  >
                    <QrCode className="w-4 h-4 text-amber-400" />
                    STAFF CARD & QR
                  </button>

                  <button
                    onClick={handleToggleStatus}
                    className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-extrabold uppercase transition-all border border-stone-700 cursor-pointer flex items-center gap-2"
                  >
                    <Power className="w-4 h-4 text-amber-400" />
                    {staff.is_active !== false ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    onClick={() => {
                      setEditForm(staff);
                      setEditFile(null);
                      setRemovePhoto(false);
                      setFormError(null);
                      setShowEditModal(true);
                    }}
                    className="py-2.5 px-5 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Edit className="w-4 h-4" />
                    EDIT PROFILE
                  </button>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-medium">
                {/* Email */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" /> Email Address
                  </span>
                  <p className="text-white font-mono text-xs font-bold truncate">
                    {staff.email || "Not Provided"}
                  </p>
                </div>

                {/* Phone */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" /> Phone Number
                  </span>
                  <p className="text-white font-mono text-xs font-bold">
                    {staff.phone || "Not Provided"}
                  </p>
                </div>

                {/* Sensitive CNIC Section - ADMIN ONLY */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-amber-500/30 space-y-1">
                  <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" /> CNIC (Confidential Admin View)
                  </span>
                  <p className="text-amber-200 font-mono text-xs font-black">
                    {staff.cnic || "Not Recorded"}
                  </p>
                </div>

                {/* Joined Date */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" /> Registration Date
                  </span>
                  <p className="text-stone-200 font-bold text-xs">{joinedDateStr}</p>
                </div>

                {/* System ID */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-stone-400" /> Unique System UUID
                  </span>
                  <p className="text-stone-300 font-mono text-[11px] truncate">{staff.id}</p>
                </div>

                {/* Access Tier */}
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-stone-400" /> Access Tier
                  </span>
                  <p className="text-amber-300 font-bold text-xs uppercase">
                    {staff.role} Access Tier
                  </p>
                </div>
              </div>
            </div>

            {/* Attendance Summary Section */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <h2 className="text-lg font-black uppercase text-white tracking-wider flex items-center gap-2 border-b border-stone-800 pb-4">
                <CheckCircle2 className="w-5 h-5 text-amber-400" />
                Staff Attendance Lifetime Summary
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Total Days Recorded
                  </span>
                  <span className="text-2xl font-black text-white font-mono">
                    {totalDaysMarked}
                  </span>
                </div>

                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Present Days
                  </span>
                  <span className="text-2xl font-black text-emerald-400 font-mono">
                    {presentDays}
                  </span>
                </div>

                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Absent Days
                  </span>
                  <span className="text-2xl font-black text-red-400 font-mono">{absentDays}</span>
                </div>

                <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Attendance Rate
                  </span>
                  <span className="text-2xl font-black text-amber-300 font-mono">
                    {attendanceRate}%
                  </span>
                </div>
              </div>

              {/* Attendance Log Table */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-extrabold text-stone-400 uppercase tracking-wider">
                  Recent Attendance Logs
                </h3>

                {attendanceRecords.length === 0 ? (
                  <p className="text-xs text-stone-500 italic py-4 text-center bg-stone-950 rounded-2xl border border-stone-800">
                    No attendance records found for this staff member yet.
                  </p>
                ) : (
                  <div className="max-h-60 overflow-y-auto scrollbar-thin rounded-2xl border border-stone-800 bg-stone-950">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-800 text-stone-500 uppercase font-extrabold text-[10px] bg-stone-900">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Updated At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800/60 font-mono text-[11px]">
                        {attendanceRecords.slice(0, 15).map((rec) => (
                          <tr key={rec.id || rec.attendance_date}>
                            <td className="py-2.5 px-4 font-bold text-white">
                              {rec.attendance_date}
                            </td>
                            <td className="py-2.5 px-4">
                              {rec.status === "present" ? (
                                <span className="text-emerald-400 font-black uppercase">
                                  ✓ Present
                                </span>
                              ) : (
                                <span className="text-red-400 font-black uppercase">
                                  ✗ Absent
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-right text-stone-500">
                              {rec.updated_at
                                ? new Date(rec.updated_at).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* EDIT MODAL */}
      {showEditModal && staff && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <h2 className="text-lg font-black uppercase text-white tracking-wider flex items-center gap-2">
                <Edit className="w-5 h-5 text-amber-400" />
                Edit Profile Details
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

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-semibold">
              <ImageUpload
                currentAvatarUrl={removePhoto ? null : staff.avatar_url}
                selectedFile={editFile}
                onFileSelect={(file) => {
                  setEditFile(file);
                  setRemovePhoto(false);
                }}
                onRemovePhoto={() => {
                  setRemovePhoto(true);
                  setEditFile(null);
                }}
                staffName={staff.full_name}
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
                  value={editForm.full_name || ""}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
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
                    value={editForm.email || ""}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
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
                    value={editForm.phone || ""}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  CNIC (Sensitive)
                </label>
                <input
                  type="text"
                  disabled={isSubmitting}
                  value={editForm.cnic || ""}
                  onChange={(e) => setEditForm({ ...editForm, cnic: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-white focus:outline-none font-mono text-amber-300"
                />
              </div>

              <div>
                <label className="block text-stone-400 uppercase tracking-wider mb-1">
                  Role
                </label>
                <select
                  disabled={isSubmitting}
                  value={editForm.role || "reception"}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value as StaffRole })}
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
                    "Save Profile"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCardModal && staff && (
        <StaffCardModal staff={staff} onClose={() => setShowCardModal(false)} />
      )}
    </AdminLayout>
  );
}

export default function StaffDetailPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <StaffDetailPageContent />
    </ProtectedRoute>
  );
}
