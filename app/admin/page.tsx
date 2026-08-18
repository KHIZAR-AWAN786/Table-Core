"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import { fetchStaffProfiles } from "@/lib/staff";
import { fetchAttendanceByDate, getFormattedTodayDate } from "@/lib/attendance";
import { fetchSupabaseOrders } from "@/lib/supabase";
import { StaffProfile, StaffAttendance } from "@/types/auth";
import { SupabaseOrder } from "@/types/cart";
import PaymentStatusBadge from "@/components/PaymentStatusBadge";
import {
  Users,
  CalendarCheck,
  Utensils,
  ChefHat,
  UserCheck,
  UserX,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

function AdminDashboardContent() {
  const { staffProfile } = useAuth();
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<StaffAttendance[]>([]);
  const [recentOrders, setRecentOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const todayStr = getFormattedTodayDate();

  const loadData = async () => {
    setLoading(true);
    try {
      const [staffData, attendanceData, ordersData] = await Promise.all([
        fetchStaffProfiles(),
        fetchAttendanceByDate(todayStr),
        fetchSupabaseOrders(),
      ]);

      setStaffList(staffData);
      setTodayAttendance(attendanceData);
      setRecentOrders(ordersData);
    } catch (err) {
      console.error("Error loading dashboard metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute key stats
  const totalStaffCount = staffList.length;
  const activeStaffCount = staffList.filter((s) => s.is_active !== false).length;
  const presentTodayCount = todayAttendance.filter((a) => a.status === "present").length;
  const absentTodayCount = todayAttendance.filter((a) => a.status === "absent").length;
  const unmarkedTodayCount = Math.max(0, activeStaffCount - (presentTodayCount + absentTodayCount));

  // Orders stats
  const newOrdersCount = recentOrders.filter((o) => o.status === "NEW").length;
  const activeOrdersCount = recentOrders.filter((o) =>
    ["ACCEPTED", "PREPARING", "READY"].includes(o.status)
  ).length;
  const kitchenTicketsCount = recentOrders.filter((o) =>
    ["NEW", "ACCEPTED", "PREPARING"].includes(o.status)
  ).length;

  return (
    <AdminLayout>
      <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl">
          <div>
            <span className="text-xs text-amber-400 font-black tracking-widest uppercase flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              AUTHENTICATED EXECUTIVE DASHBOARD
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
              WELCOME BACK, {staffProfile?.full_name || "ADMINISTRATOR"}
            </h1>
            <p className="text-xs text-stone-400 mt-1">
              TableCore Operations, Staff Directory, and Attendance Monitoring System
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all border border-stone-700 cursor-pointer flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Overview
          </button>
        </div>

        {/* METRICS CARDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Total Staff */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Total Staff
              </span>
              <div className="w-10 h-10 bg-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center border border-amber-500/30">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-white font-mono">
                {totalStaffCount}
              </span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800">
                {activeStaffCount} Active
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Registered restaurant staff members
            </p>
          </div>

          {/* Card 2: Present Today */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Present Today
              </span>
              <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/30">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-emerald-400 font-mono">
                {presentTodayCount}
              </span>
              {activeStaffCount > 0 && (
                <span className="text-xs font-bold text-amber-300 font-mono">
                  {Math.round((presentTodayCount / activeStaffCount) * 100)}%
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-500">
              Staff marked present for {todayStr}
            </p>
          </div>

          {/* Card 3: Absent Today */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Absent Today
              </span>
              <div className="w-10 h-10 bg-red-900/30 text-red-400 rounded-2xl flex items-center justify-center border border-red-800/40">
                <UserX className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-red-400 font-mono">
                {absentTodayCount}
              </span>
              {unmarkedTodayCount > 0 && (
                <span className="text-[11px] font-bold text-stone-400">
                  ({unmarkedTodayCount} Unmarked)
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-500">
              Staff marked absent today
            </p>
          </div>

          {/* Card 4: Active Orders & Kitchen Tickets */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Live Orders
              </span>
              <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/30">
                <Utensils className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-white font-mono">
                {newOrdersCount + activeOrdersCount}
              </span>
              <span className="text-xs font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-800">
                {kitchenTicketsCount} Kitchen
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Orders currently processing or active
            </p>
          </div>
        </div>

        {/* QUICK ACTIONS SECTION */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-stone-400 uppercase tracking-wider">
            Quick Actions & Systems Access
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Quick Action 1: Open Reception */}
            <Link
              href="/reception"
              className="bg-stone-900 hover:bg-stone-850 border border-stone-800 hover:border-amber-500/60 rounded-3xl p-5 shadow-xl transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 bg-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center border border-amber-500/30 group-hover:scale-110 transition-transform">
                  <Utensils className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                  RECEPTION
                </h3>
                <p className="text-xs text-stone-400">
                  Live orders, receipt printing & table dispatch
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs font-extrabold text-amber-400 group-hover:text-amber-300">
                <span>Launch Reception →</span>
              </div>
            </Link>

            {/* Quick Action 2: Open Kitchen */}
            <Link
              href="/kitchen"
              className="bg-stone-900 hover:bg-stone-850 border border-stone-800 hover:border-red-500/60 rounded-3xl p-5 shadow-xl transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 bg-red-900/30 text-red-400 rounded-2xl flex items-center justify-center border border-red-800/40 group-hover:scale-110 transition-transform">
                  <ChefHat className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                  KITCHEN KDS
                </h3>
                <p className="text-xs text-stone-400">
                  Realtime chef preparation & status updates
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs font-extrabold text-red-400 group-hover:text-red-300">
                <span>Launch Kitchen →</span>
              </div>
            </Link>

            {/* Quick Action 3: Staff Management */}
            <Link
              href="/admin/staff"
              className="bg-stone-900 hover:bg-stone-850 border border-stone-800 hover:border-emerald-500/60 rounded-3xl p-5 shadow-xl transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/30 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                  STAFF MANAGEMENT
                </h3>
                <p className="text-xs text-stone-400">
                  View staff directory, roles, and profiles
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs font-extrabold text-emerald-400 group-hover:text-emerald-300">
                <span>Manage Staff →</span>
              </div>
            </Link>

            {/* Quick Action 4: Attendance */}
            <Link
              href="/admin/attendance"
              className="bg-stone-900 hover:bg-stone-850 border border-stone-800 hover:border-blue-500/60 rounded-3xl p-5 shadow-xl transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/30 group-hover:scale-110 transition-transform">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                  ATTENDANCE
                </h3>
                <p className="text-xs text-stone-400">
                  Mark daily attendance & view monthly reports
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs font-extrabold text-blue-400 group-hover:text-blue-300">
                <span>Manage Attendance →</span>
              </div>
            </Link>
          </div>
        </div>

        {/* TODAY'S ATTENDANCE & RECENT ORDERS SPLIT SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Attendance Overview Widget */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-4">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-amber-400" />
                  Today&apos;s Attendance Status ({todayStr})
                </h3>
                <Link
                  href="/admin/attendance"
                  className="text-xs font-extrabold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  Mark All →
                </Link>
              </div>

              {loading ? (
                <div className="py-8 text-center text-xs text-stone-400 animate-pulse font-bold">
                  Loading attendance records...
                </div>
              ) : staffList.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  No staff members registered in database.
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin pr-1">
                  {staffList.map((staff) => {
                    const record = todayAttendance.find((a) => a.staff_id === staff.id);
                    const status = record?.status;

                    return (
                      <div
                        key={staff.id}
                        className="flex items-center justify-between bg-stone-950 p-3 rounded-2xl border border-stone-800 text-xs font-medium"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-stone-900 text-amber-400 rounded-xl flex items-center justify-center font-black text-xs border border-stone-800">
                            {staff.full_name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-extrabold text-white block">
                              {staff.full_name}
                            </span>
                            <span className="text-[10px] text-stone-400 uppercase font-mono">
                              {staff.role}
                            </span>
                          </div>
                        </div>

                        <div>
                          {status === "present" ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-950 text-emerald-400 text-[11px] font-black rounded-lg border border-emerald-800 uppercase">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Present
                            </span>
                          ) : status === "absent" ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-950 text-red-400 text-[11px] font-black rounded-lg border border-red-800 uppercase">
                              <UserX className="w-3.5 h-3.5" /> Absent
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-800 text-stone-400 text-[11px] font-bold rounded-lg border border-stone-700 uppercase">
                              Not Marked
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Live Recent Orders Feed */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-4">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-amber-400" />
                  Recent Customer Orders
                </h3>
                <Link
                  href="/reception"
                  className="text-xs font-extrabold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  View All ({recentOrders.length}) →
                </Link>
              </div>

              {loading ? (
                <div className="py-8 text-center text-xs text-stone-400 animate-pulse font-bold">
                  Loading recent orders...
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  No orders recorded yet.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto scrollbar-thin pr-1">
                  {recentOrders.slice(0, 5).map((order) => {
                    const formattedTime = new Date(order.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={order.id}
                        className="bg-stone-950 p-3 rounded-2xl border border-stone-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-amber-400 text-sm">
                              {order.order_number}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {formattedTime}
                            </span>
                          </div>
                          <span className="text-stone-300 font-medium text-[11px] block mt-0.5">
                            {order.customer_name} ({order.order_type})
                          </span>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1">
                          <span className="font-mono font-extrabold text-white block">
                            PKR {order.total.toLocaleString()}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                                order.status === "NEW"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                  : order.status === "READY" || order.status === "COMPLETED"
                                  ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                  : "bg-blue-950 text-blue-300 border border-blue-800"
                              }`}
                            >
                              {order.status}
                            </span>
                            <PaymentStatusBadge status={order.payment_status} size="sm" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
