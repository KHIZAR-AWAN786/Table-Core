"use client";

import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import { fetchStaffProfiles } from "@/lib/staff";
import {
  fetchAttendanceByDate,
  fetchAttendanceByMonth,
  markStaffAttendance,
  getFormattedTodayDate,
} from "@/lib/attendance";
import { StaffProfile, StaffAttendance, AttendanceStatus } from "@/types/auth";
import {
  CalendarCheck,
  CheckCircle2,
  UserX,
  RefreshCw,
  Calendar as CalendarIcon,
  Users,
  Grid,
  List,
  Check,
  X,
  Award,
} from "lucide-react";

function AttendanceDashboardContent() {
  const todayStr = getFormattedTodayDate();
  const todayObj = new Date();

  // Selected Month and Year for Report & Calendar
  const [selectedMonth, setSelectedMonth] = useState<number>(todayObj.getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(todayObj.getFullYear());

  // View state: "MARKING" | "REPORT" | "CALENDAR"
  const [activeTab, setActiveTab] = useState<"MARKING" | "REPORT" | "CALENDAR">("MARKING");

  // Data states
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<StaffAttendance[]>([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState<StaffAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const years = [2025, 2026, 2027, 2028];

  const loadData = async () => {
    setLoading(true);
    try {
      const [profiles, todayRecs, monthRecs] = await Promise.all([
        fetchStaffProfiles(),
        fetchAttendanceByDate(todayStr),
        fetchAttendanceByMonth(selectedYear, selectedMonth),
      ]);
      setStaffList(profiles.filter((s) => s.is_active !== false)); // active staff
      setTodayAttendance(todayRecs);
      setMonthlyAttendance(monthRecs);
    } catch (err) {
      console.error("Error loading attendance data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  const handleMarkAttendance = async (staffId: string, status: AttendanceStatus) => {
    setMarkingId(staffId);
    // Optimistic local update
    setTodayAttendance((prev) => {
      const filtered = prev.filter((a) => a.staff_id !== staffId);
      return [...filtered, { staff_id: staffId, attendance_date: todayStr, status }];
    });

    const { success, error } = await markStaffAttendance(staffId, todayStr, status);
    setMarkingId(null);

    if (!success) {
      alert(`Failed to mark attendance: ${error?.message}`);
      loadData();
    } else {
      // Reload monthly attendance as well
      const updatedMonth = await fetchAttendanceByMonth(selectedYear, selectedMonth);
      setMonthlyAttendance(updatedMonth);
    }
  };

  // Days in selected month
  const daysInMonthCount = new Date(selectedYear, selectedMonth, 0).getDate();
  const daysArray = Array.from({ length: daysInMonthCount }, (_, i) => i + 1);

  // Summary Metrics
  const totalActiveStaff = staffList.length;
  const presentTodayCount = todayAttendance.filter((a) => a.status === "present").length;
  const absentTodayCount = todayAttendance.filter((a) => a.status === "absent").length;

  // Monthly stats calculation per staff
  const staffMonthlyStats = staffList.map((staff) => {
    const records = monthlyAttendance.filter((a) => a.staff_id === staff.id);
    const present = records.filter((a) => a.status === "present").length;
    const absent = records.filter((a) => a.status === "absent").length;
    const totalRecorded = records.length;
    const percent =
      daysInMonthCount > 0 ? ((present / daysInMonthCount) * 100).toFixed(2) : "0.00";

    return {
      staff,
      present,
      absent,
      totalDays: daysInMonthCount,
      percent: parseFloat(percent),
    };
  });

  const avgAttendancePercent =
    staffMonthlyStats.length > 0
      ? (
          staffMonthlyStats.reduce((acc, curr) => acc + curr.percent, 0) /
          staffMonthlyStats.length
        ).toFixed(2)
      : "0.00";

  return (
    <AdminLayout>
      <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
        {/* Top Title & Month/Year Controls */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl">
          <div>
            <span className="text-xs text-amber-400 font-black tracking-widest uppercase flex items-center gap-1.5 mb-1">
              <CalendarCheck className="w-4 h-4 text-amber-400" />
              ATTENDANCE MONITORING & AUDIT
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
              ATTENDANCE MANAGEMENT
            </h1>
            <p className="text-xs text-stone-400 mt-1">
              Today: <span className="text-amber-300 font-bold font-mono">{todayStr}</span> • Mark daily presence & generate monthly attendance reports
            </p>
          </div>

          {/* Month & Year Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-stone-950 p-2 rounded-2xl border border-stone-800">
              <CalendarIcon className="w-4 h-4 text-amber-400 shrink-0" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="bg-transparent text-white text-xs font-bold focus:outline-none uppercase"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value} className="bg-stone-900 text-white">
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-transparent text-white text-xs font-bold focus:outline-none font-mono"
              >
                {years.map((y) => (
                  <option key={y} value={y} className="bg-stone-900 text-white">
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all border border-stone-700 cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* SUMMARY KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-2">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Active Staff
            </span>
            <span className="text-3xl font-black text-white font-mono">{totalActiveStaff}</span>
            <p className="text-[11px] text-stone-500">Eligible staff members</p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-2">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Present Today
            </span>
            <span className="text-3xl font-black text-emerald-400 font-mono">
              {presentTodayCount}
            </span>
            <p className="text-[11px] text-stone-500">Marked present for {todayStr}</p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-2">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Absent Today
            </span>
            <span className="text-3xl font-black text-red-400 font-mono">
              {absentTodayCount}
            </span>
            <p className="text-[11px] text-stone-500">Marked absent for {todayStr}</p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-2">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Avg Attendance Rate
            </span>
            <span className="text-3xl font-black text-amber-300 font-mono">
              {avgAttendancePercent}%
            </span>
            <p className="text-[11px] text-stone-500">
              For {months.find((m) => m.value === selectedMonth)?.label} {selectedYear}
            </p>
          </div>
        </div>

        {/* NAVIGATION TABS FOR MODES */}
        <div className="flex items-center gap-2 border-b border-stone-800 pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab("MARKING")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "MARKING"
                ? "bg-[#FE9A00] text-gray-950 shadow-lg"
                : "bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            TODAY&apos;S ATTENDANCE MARKING ({todayStr})
          </button>

          <button
            onClick={() => setActiveTab("REPORT")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "REPORT"
                ? "bg-[#B32B20] text-white shadow-lg"
                : "bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <List className="w-4 h-4" />
            MONTHLY REPORT SUMMARY
          </button>

          <button
            onClick={() => setActiveTab("CALENDAR")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "CALENDAR"
                ? "bg-amber-600 text-white shadow-lg"
                : "bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <Grid className="w-4 h-4" />
            CALENDAR GRID VIEW (P/A)
          </button>
        </div>

        {/* TAB 1: TODAY'S ATTENDANCE MARKING */}
        {activeTab === "MARKING" && (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-5 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider">
                  Today&apos;s Staff Roster ({todayStr})
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Click Present or Absent to log or update attendance for today
                </p>
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-xs text-stone-400 animate-pulse font-bold">
                Loading staff attendance roster...
              </div>
            ) : staffList.length === 0 ? (
              <div className="py-16 text-center text-xs text-stone-500">
                No active staff profiles found in directory.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-stone-950 border-b border-stone-800 text-stone-400 uppercase tracking-wider font-extrabold text-[11px]">
                      <th className="py-4 px-6">Staff Name</th>
                      <th className="py-4 px-4">Role</th>
                      <th className="py-4 px-4">Today&apos;s Status</th>
                      <th className="py-4 px-6 text-right">Mark Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/80 font-medium">
                    {staffList.map((staff) => {
                      const record = todayAttendance.find((a) => a.staff_id === staff.id);
                      const currentStatus = record?.status;

                      return (
                        <tr key={staff.id} className="hover:bg-stone-850/60 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-amber-500/20 text-amber-300 rounded-xl flex items-center justify-center font-black text-xs border border-amber-500/30">
                                {staff.full_name.charAt(0)}
                              </div>
                              <div>
                                <span className="font-extrabold text-white text-sm block">
                                  {staff.full_name}
                                </span>
                                <span className="text-[10px] text-stone-500 font-mono">
                                  {staff.email || staff.phone || "Staff Profile"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span className="px-3 py-1 bg-stone-950 text-amber-300 font-black text-[10px] uppercase rounded-lg border border-stone-800">
                              {staff.role}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            {currentStatus === "present" ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950 text-emerald-400 font-black text-xs rounded-lg border border-emerald-800 uppercase">
                                <CheckCircle2 className="w-4 h-4" /> Present
                              </span>
                            ) : currentStatus === "absent" ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-950 text-red-400 font-black text-xs rounded-lg border border-red-800 uppercase">
                                <UserX className="w-4 h-4" /> Absent
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-800 text-stone-400 font-bold text-xs rounded-lg border border-stone-700 uppercase">
                                Not Marked
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-6 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleMarkAttendance(staff.id, "present")}
                                disabled={markingId === staff.id}
                                className={`py-2 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border active:scale-95 ${
                                  currentStatus === "present"
                                    ? "bg-emerald-600 text-white border-emerald-500 shadow-md ring-2 ring-emerald-500/40"
                                    : "bg-stone-800 hover:bg-emerald-950 text-stone-300 hover:text-emerald-300 border-stone-700"
                                }`}
                              >
                                <Check className="w-4 h-4 stroke-[3]" />
                                Present
                              </button>

                              <button
                                onClick={() => handleMarkAttendance(staff.id, "absent")}
                                disabled={markingId === staff.id}
                                className={`py-2 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border active:scale-95 ${
                                  currentStatus === "absent"
                                    ? "bg-red-600 text-white border-red-500 shadow-md ring-2 ring-red-500/40"
                                    : "bg-stone-800 hover:bg-red-950 text-stone-300 hover:text-red-300 border-stone-700"
                                }`}
                              >
                                <X className="w-4 h-4 stroke-[3]" />
                                Absent
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FULL MONTH REPORT SUMMARY */}
        {activeTab === "REPORT" && (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-5 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider">
                  Monthly Summary Report: {months.find((m) => m.value === selectedMonth)?.label}{" "}
                  {selectedYear}
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Calculated attendance percentage based on total days in month ({daysInMonthCount} days)
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-stone-950 border-b border-stone-800 text-stone-400 uppercase tracking-wider font-extrabold text-[11px]">
                    <th className="py-4 px-6">Staff Name</th>
                    <th className="py-4 px-4">Role</th>
                    <th className="py-4 px-4">Present Days</th>
                    <th className="py-4 px-4">Absent Days</th>
                    <th className="py-4 px-4">Total Days</th>
                    <th className="py-4 px-6 text-right">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/80 font-medium">
                  {staffMonthlyStats.map(({ staff, present, absent, totalDays, percent }) => (
                    <tr key={staff.id} className="hover:bg-stone-850/60 transition-colors">
                      <td className="py-4 px-6 font-extrabold text-white text-sm">
                        {staff.full_name}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-stone-950 text-amber-300 font-bold text-[10px] uppercase rounded-lg border border-stone-800">
                          {staff.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-emerald-400 font-black text-sm">
                        {present}
                      </td>
                      <td className="py-4 px-4 font-mono text-red-400 font-black text-sm">
                        {absent}
                      </td>
                      <td className="py-4 px-4 font-mono text-stone-300">{totalDays}</td>
                      <td className="py-4 px-6 text-right">
                        <span
                          className={`inline-block px-3 py-1 font-mono font-black text-xs rounded-lg border ${
                            percent >= 85
                              ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                              : percent >= 70
                              ? "bg-amber-950 text-amber-300 border-amber-800"
                              : "bg-red-950 text-red-300 border-red-800"
                          }`}
                        >
                          {percent.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: MONTHLY CALENDAR GRID VIEW */}
        {activeTab === "CALENDAR" && (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl p-6 space-y-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider">
                  Monthly Grid Matrix ({months.find((m) => m.value === selectedMonth)?.label}{" "}
                  {selectedYear})
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  <span className="text-emerald-400 font-bold">P = Present</span> •{" "}
                  <span className="text-red-400 font-bold">A = Absent</span> •{" "}
                  <span className="text-stone-500 font-bold">- = Not Recorded</span>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto pb-4 scrollbar-thin">
              <table className="w-full text-center text-xs border-collapse">
                <thead>
                  <tr className="bg-stone-950 border-b border-stone-800 text-stone-400 uppercase font-extrabold text-[10px]">
                    <th className="py-3 px-4 text-left min-w-[140px] sticky left-0 bg-stone-950 z-10">
                      Staff Name
                    </th>
                    {daysArray.map((dayNum) => (
                      <th key={dayNum} className="py-3 px-1.5 min-w-[32px] font-mono">
                        {String(dayNum).padStart(2, "0")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/60 font-mono">
                  {staffList.map((staff) => (
                    <tr key={staff.id} className="hover:bg-stone-850/60 transition-colors">
                      <td className="py-3 px-4 text-left font-extrabold text-white text-xs sticky left-0 bg-stone-900 z-10 truncate border-r border-stone-800">
                        {staff.full_name}
                      </td>

                      {daysArray.map((dayNum) => {
                        const dateStr = `${selectedYear}-${String(selectedMonth).padStart(
                          2,
                          "0"
                        )}-${String(dayNum).padStart(2, "0")}`;

                        const rec = monthlyAttendance.find(
                          (a) => a.staff_id === staff.id && a.attendance_date === dateStr
                        );

                        const isP = rec?.status === "present";
                        const isA = rec?.status === "absent";

                        return (
                          <td key={dayNum} className="py-3 px-1">
                            {isP ? (
                              <span
                                className="inline-block w-6 h-6 leading-6 bg-emerald-950 text-emerald-400 font-black rounded-lg border border-emerald-800 text-[10px]"
                                title={`${staff.full_name}: Present on ${dateStr}`}
                              >
                                P
                              </span>
                            ) : isA ? (
                              <span
                                className="inline-block w-6 h-6 leading-6 bg-red-950 text-red-400 font-black rounded-lg border border-red-800 text-[10px]"
                                title={`${staff.full_name}: Absent on ${dateStr}`}
                              >
                                A
                              </span>
                            ) : (
                              <span className="inline-block w-6 h-6 leading-6 text-stone-600 font-bold text-[10px]">
                                -
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AttendanceDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AttendanceDashboardContent />
    </ProtectedRoute>
  );
}
