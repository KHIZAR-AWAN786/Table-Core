"use client";

import React from "react";
import Link from "next/link";
import { StaffProfile, AttendanceStatus } from "@/types/auth";
import StaffAvatar from "@/components/StaffAvatar";
import {
  CheckCircle2,
  UserX,
  Clock,
  Eye,
  Edit,
  Mail,
  Phone,
  Power,
  QrCode,
  CreditCard,
} from "lucide-react";

interface StaffCardProps {
  staff: StaffProfile;
  todayAttendance?: AttendanceStatus;
  onEdit: (staff: StaffProfile) => void;
  onToggleStatus: (staff: StaffProfile) => void;
  onViewStaffCard: (staff: StaffProfile) => void;
}

export default function StaffCard({
  staff,
  todayAttendance,
  onEdit,
  onToggleStatus,
  onViewStaffCard,
}: StaffCardProps) {
  const isPresent = todayAttendance === "present";
  const isAbsent = todayAttendance === "absent";
  const staffNumberStr = staff.staff_number || `SSX-${staff.id.slice(0, 5).toUpperCase()}`;

  return (
    <div className="bg-stone-900 border border-stone-800 hover:border-stone-700/80 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
      {/* Top Background Subtle Glow */}
      <div className="absolute -top-16 -right-16 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />

      {/* Main Content */}
      <div className="space-y-4">
        {/* Profile Avatar & Header */}
        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <StaffAvatar
            name={staff.full_name}
            avatarUrl={staff.avatar_url}
            role={staff.role}
            size="xl"
            className="group-hover:scale-105 transition-transform border-2 border-stone-800"
          />

          <div>
            <h3 className="text-base font-black text-white uppercase tracking-wider line-clamp-1">
              {staff.full_name}
            </h3>
            <div className="mt-1 flex items-center justify-center gap-2">
              <span
                className={`inline-block px-3 py-0.5 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
                  staff.role === "admin"
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                    : staff.role === "reception"
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    : "bg-red-900/30 text-red-300 border-red-800/40"
                }`}
              >
                {staff.role}
              </span>
              <span className="text-[10px] font-mono text-stone-400 font-bold px-2 py-0.5 bg-stone-950 rounded-md border border-stone-800">
                {staffNumberStr}
              </span>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-stone-950/80 rounded-2xl p-3.5 border border-stone-800/80 space-y-2 text-xs">
          {/* Email */}
          <div className="flex items-center gap-2.5 text-stone-300 font-mono">
            <Mail className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <span className="truncate text-[11px]" title={staff.email || undefined}>
              {staff.email || <span className="text-stone-600 italic font-sans">No email provided</span>}
            </span>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-2.5 text-stone-300 font-mono">
            <Phone className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <span className="truncate text-[11px]">
              {staff.phone || <span className="text-stone-600 italic font-sans">No phone provided</span>}
            </span>
          </div>
        </div>

        {/* Status Indicators Grid: Today's Attendance & Account Status */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-black uppercase tracking-wider">
          {/* Today's Attendance */}
          <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-center flex flex-col justify-center items-center">
            <span className="text-stone-500 text-[9px] font-bold block mb-1">TODAY</span>
            {isPresent ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> PRESENT
              </span>
            ) : isAbsent ? (
              <span className="text-red-400 flex items-center gap-1">
                <UserX className="w-3 h-3" /> ABSENT
              </span>
            ) : (
              <span className="text-stone-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-stone-500" /> NOT MARKED
              </span>
            )}
          </div>

          {/* Active Status */}
          <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-center flex flex-col justify-center items-center">
            <span className="text-stone-500 text-[9px] font-bold block mb-1">STATUS</span>
            <button
              onClick={() => onToggleStatus(staff)}
              className={`flex items-center gap-1 transition-colors cursor-pointer hover:underline ${
                staff.is_active !== false ? "text-emerald-400" : "text-stone-500"
              }`}
              title="Click to toggle active status"
            >
              <Power className="w-3 h-3" />
              {staff.is_active !== false ? "ACTIVE" : "INACTIVE"}
            </button>
          </div>
        </div>
      </div>

      {/* Staff ID Card Action Banner */}
      <div className="pt-3">
        <button
          onClick={() => onViewStaffCard(staff)}
          className="w-full py-2.5 px-3 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          title="Download or Print Employee ID Card with Verification QR Code"
        >
          <QrCode className="w-4 h-4" />
          STAFF CARD & QR CODE
        </button>
      </div>

      {/* Footer Details & Edit Action Buttons */}
      <div className="pt-3 mt-3 border-t border-stone-800 flex items-center gap-2">
        <Link
          href={`/admin/staff/${staff.id}`}
          className="flex-1 py-2 px-3 bg-stone-800 hover:bg-stone-750 text-amber-300 hover:text-amber-200 rounded-xl font-extrabold text-[11px] uppercase tracking-wider transition-all border border-stone-700 flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Eye className="w-3.5 h-3.5" />
          DETAILS
        </Link>

        <button
          onClick={() => onEdit(staff)}
          className="flex-1 py-2 px-3 bg-stone-800 hover:bg-stone-750 text-stone-200 hover:text-white rounded-xl font-extrabold text-[11px] uppercase tracking-wider transition-all border border-stone-700 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Edit className="w-3.5 h-3.5 text-stone-400" />
          EDIT
        </button>
      </div>
    </div>
  );
}
