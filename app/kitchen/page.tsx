"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  fetchSupabaseOrders,
  updateSupabaseOrderStatus,
  supabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { SupabaseOrder, OrderStatus } from "@/types/cart";
import PaymentStatusBadge from "@/components/PaymentStatusBadge";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import {
  Flame,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Home,
  UtensilsCrossed,
  ChefHat,
  Wifi,
  WifiOff,
  Check,
  User as UserIcon,
  LogOut,
} from "lucide-react";

function KitchenDashboardContent() {
  const { user, staffProfile, signOut } = useAuth();
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"NEW" | "PREPARING" | "READY">("NEW");

  const loadOrders = async () => {
    setLoading(true);
    const fetched = await fetchSupabaseOrders();
    setOrders(fetched);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();

    if (isSupabaseConfigured) {
      const channel = supabase
        .channel("kitchen_orders_channel")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          () => {
            fetchSupabaseOrders().then((updated) => setOrders(updated));
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    await updateSupabaseOrderStatus(orderId, newStatus);
    setUpdatingId(null);
  };

  const newOrders = orders.filter((o) => ["NEW", "ACCEPTED"].includes(o.status));
  const preparingOrders = orders.filter((o) => o.status === "PREPARING");
  const readyOrders = orders.filter((o) => o.status === "READY");

  const displayedOrders =
    activeTab === "NEW"
      ? newOrders
      : activeTab === "PREPARING"
        ? preparingOrders
        : readyOrders;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16">
      <header className="w-full bg-[#B32B20] border-b border-red-900 py-4 px-4 sm:px-8 shadow-2xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 bg-red-950/60 hover:bg-red-950 text-white rounded-xl transition-colors"
              title="Go to Customer Menu"
            >
              <Home className="w-5 h-5" />
            </Link>

            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-widest uppercase text-white flex items-center gap-2">
                <ChefHat className="w-7 h-7 text-amber-300" />
                KITCHEN DISPLAY SYSTEM (KDS)
              </h1>
              <p className="text-xs text-red-200 font-medium">
                Realtime Chef Ticket Dispatch & Food Preparation Station
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            {staffProfile && (
              <div className="flex items-center gap-2 bg-red-950/70 border border-red-900/80 px-3 py-1.5 rounded-xl text-xs">
                <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-extrabold text-white">{staffProfile.full_name || user?.email}</span>
                <span className="bg-amber-500/20 text-amber-300 font-black text-[10px] px-2 py-0.5 rounded uppercase border border-amber-500/30">
                  {staffProfile.role}
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 bg-red-950/70 text-xs px-3 py-1.5 rounded-full border border-red-800 font-bold">
              {isSupabaseConfigured ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 uppercase tracking-wider">KDS Realtime Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-300">Offline / Demo Mode</span>
                </>
              )}
            </div>

            <button
              onClick={loadOrders}
              className="p-2 bg-red-900/60 hover:bg-red-900 text-white rounded-xl transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            <button
              onClick={signOut}
              className="py-1.5 px-3 bg-red-950 hover:bg-red-900 text-white rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold border border-red-800"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5 text-red-300" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-3 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("NEW")}
            className={`py-3 px-6 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "NEW"
              ? "bg-[#FE9A00] text-gray-950 shadow-lg shadow-amber-500/20 scale-100"
              : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
          >
            <AlertCircle className="w-5 h-5" />
            NEW TICKETS ({newOrders.length})
          </button>

          <button
            onClick={() => setActiveTab("PREPARING")}
            className={`py-3 px-6 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "PREPARING"
              ? "bg-amber-600 text-white shadow-lg shadow-amber-900/30 scale-100"
              : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
          >
            <Flame className="w-5 h-5 text-amber-300 animate-pulse" />
            PREPARING ({preparingOrders.length})
          </button>

          <button
            onClick={() => setActiveTab("READY")}
            className={`py-3 px-6 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "READY"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/30 scale-100"
              : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            READY FOR PICKUP ({readyOrders.length})
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        {loading && orders.length === 0 ? (
          <div className="py-16 text-center text-zinc-500 font-bold animate-pulse text-sm">
            Loading Realtime Chef Tickets...
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="bg-zinc-900 rounded-3xl p-12 text-center border border-zinc-800 my-6 max-w-md mx-auto">
            <UtensilsCrossed className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-zinc-300 uppercase">
              No {activeTab} Tickets
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              New orders will automatically appear here in Realtime for preparation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedOrders.map((order) => {
              const formattedTime = new Date(order.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={order.id}
                  className={`bg-zinc-900 rounded-3xl p-6 border-2 shadow-2xl flex flex-col justify-between transition-all duration-300 ${order.status === "NEW" || order.status === "ACCEPTED"
                    ? "border-[#FE9A00] ring-4 ring-[#FE9A00]/20"
                    : order.status === "PREPARING"
                      ? "border-amber-500 ring-4 ring-amber-500/20"
                      : "border-emerald-500 ring-4 ring-emerald-500/20"
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-400 font-bold font-mono block">
                            TICKET {order.order_number}
                          </span>
                          <PaymentStatusBadge status={order.payment_status} size="sm" />
                        </div>
                        <div className="text-[11px] text-zinc-400 flex items-center gap-1 font-mono mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" /> {formattedTime}
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1.5 text-xs font-black rounded-xl uppercase tracking-wider shadow ${order.order_type === "DINE_IN"
                            ? "bg-red-700 text-yellow-300"
                            : "bg-blue-600 text-white"
                            }`}
                        >
                          {order.order_type === "DINE_IN"
                            ? `TABLE #${order.table_number || "N/A"}`
                            : "TAKEAWAY"}
                        </span>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="mb-4 bg-amber-950/60 border border-amber-800/80 p-3 rounded-2xl text-amber-200 text-xs font-medium">
                        <span className="font-extrabold text-amber-400 block uppercase text-[10px] tracking-wider mb-0.5">
                          Kitchen Instruction:
                        </span>
                        &quot;{order.notes}&quot;
                      </div>
                    )}

                    <div className="space-y-3 mb-6">
                      <span className="text-xs font-black uppercase text-zinc-400 tracking-wider block">
                        ITEMS TO PREPARE:
                      </span>
                      <div className="space-y-2">
                        {order.order_items && order.order_items.length > 0 ? (
                          order.order_items.map((item, idx) => (
                            <div
                              key={item.id || idx}
                              className="flex items-center justify-between text-base font-extrabold text-white bg-zinc-950/80 py-3 px-4 rounded-2xl border border-zinc-800 shadow-inner"
                            >
                              <span className="leading-snug">{item.product_name}</span>
                              <span className="text-amber-400 font-black text-xl ml-3 bg-amber-950/80 px-3 py-1 rounded-xl border border-amber-800/60">
                                ×{item.quantity}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-zinc-500 italic">
                            Order items loading...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-4 mt-2">
                    {(order.status === "NEW" || order.status === "ACCEPTED") && (
                      <button
                        onClick={() => handleStatusChange(order.id, "PREPARING")}
                        disabled={updatingId === order.id}
                        className="w-full py-3.5 px-4 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                      >
                        {updatingId === order.id ? (
                          "Updating..."
                        ) : (
                          <>
                            <Flame className="w-5 h-5 fill-gray-950" />
                            START PREPARING
                          </>
                        )}
                      </button>
                    )}

                    {order.status === "PREPARING" && (
                      <button
                        onClick={() => handleStatusChange(order.id, "READY")}
                        disabled={updatingId === order.id}
                        className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                        MARK READY
                      </button>
                    )}

                    {order.status === "READY" && (
                      <div className="py-3 text-center bg-emerald-950 text-emerald-300 font-extrabold text-xs rounded-xl border border-emerald-800 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        READY AT PICKUP COUNTER
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function KitchenDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin", "kitchen"]}>
      <AdminLayout>
        <KitchenDashboardContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}
