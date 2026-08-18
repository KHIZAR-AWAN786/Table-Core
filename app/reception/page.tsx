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
import ReceiptPreviewModal from "@/components/ReceiptPreviewModal";
import PaymentStatusBadge from "@/components/PaymentStatusBadge";
import PaymentModal from "@/components/PaymentModal";
import PaymentDetailsModal from "@/components/PaymentDetailsModal";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import {
  Utensils,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Phone,
  User as UserIcon,
  ShoppingBag,
  Home,
  Check,
  Wifi,
  WifiOff,
  Printer,
  LogOut,
  DollarSign,
  FileText,
  CreditCard,
} from "lucide-react";

function ReceptionDashboardContent() {
  const { user, staffProfile, signOut } = useAuth();
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"NEW" | "ACTIVE" | "COMPLETED">("NEW");
  
  // Modals state
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<SupabaseOrder | null>(null);
  const [paymentOrderForRecord, setPaymentOrderForRecord] = useState<SupabaseOrder | null>(null);
  const [paymentOrderForDetails, setPaymentOrderForDetails] = useState<SupabaseOrder | null>(null);

  // Fetch initial orders
  const loadOrders = async () => {
    setLoading(true);
    const fetched = await fetchSupabaseOrders();
    setOrders(fetched);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();

    // Enable Supabase Realtime Subscription for Reception Dashboard (orders + payment_transactions)
    if (isSupabaseConfigured) {
      const ordersChannel = supabase
        .channel("reception_orders_channel")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          () => {
            fetchSupabaseOrders().then((updated) => setOrders(updated));
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "payment_transactions" },
          () => {
            fetchSupabaseOrders().then((updated) => setOrders(updated));
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(ordersChannel);
      };
    }
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    // Optimistic local UI update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    await updateSupabaseOrderStatus(orderId, newStatus);
    setUpdatingId(null);
  };

  const handlePaymentUpdated = (updatedOrder: SupabaseOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o))
    );
    loadOrders();
  };

  const newOrders = orders.filter((o) => o.status === "NEW");
  const activeOrders = orders.filter((o) =>
    ["ACCEPTED", "PREPARING", "READY"].includes(o.status)
  );
  const completedOrders = orders.filter((o) =>
    ["COMPLETED", "CANCELLED"].includes(o.status)
  );

  const displayedOrders =
    activeTab === "NEW"
      ? newOrders
      : activeTab === "ACTIVE"
        ? activeOrders
        : completedOrders;

  return (
    <div className="min-h-screen bg-stone-900 text-zinc-100 font-sans pb-16">
      {/* Header Bar */}
      <header className="w-full bg-[#B32B20] border-b border-red-900/60 py-4 px-4 sm:px-8 shadow-xl sticky top-0 z-40 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 bg-red-950/50 hover:bg-red-950 text-white rounded-xl transition-colors"
              title="Go to Customer Menu"
            >
              <Home className="w-5 h-5" />
            </Link>

            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-widest uppercase text-white flex items-center gap-2">
                <Utensils className="w-6 h-6 text-amber-300" />
                RECEPTION DASHBOARD
              </h1>
              <p className="text-xs text-red-200 font-medium">
                Live Order Management, Payment POS & Table Dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            {/* Staff User Badge */}
            {staffProfile && (
              <div className="flex items-center gap-2 bg-red-950/70 border border-red-900/80 px-3 py-1.5 rounded-xl text-xs">
                <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-extrabold text-white">{staffProfile.full_name || user?.email}</span>
                <span className="bg-amber-500/20 text-amber-300 font-black text-[10px] px-2 py-0.5 rounded uppercase border border-amber-500/30">
                  {staffProfile.role}
                </span>
              </div>
            )}

            {/* Realtime Status Indicator */}
            <div className="flex items-center gap-1.5 bg-red-950/60 text-xs px-3 py-1.5 rounded-full border border-red-800/60 font-bold">
              {isSupabaseConfigured ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 uppercase tracking-wider">Realtime Live</span>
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
              className="p-2 bg-red-900/50 hover:bg-red-900 text-white rounded-xl transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            {/* Logout Button */}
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


      {/* Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6 no-print">
        <div className="flex items-center gap-2 border-b border-stone-800 pb-3 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("NEW")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "NEW"
              ? "bg-[#FE9A00] text-gray-900 shadow-lg shadow-amber-500/20"
              : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
              }`}
          >
            <AlertCircle className="w-4 h-4" />
            NEW ORDERS ({newOrders.length})
          </button>

          <button
            onClick={() => setActiveTab("ACTIVE")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "ACTIVE"
              ? "bg-[#B32B20] text-white shadow-lg shadow-red-900/30"
              : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
              }`}
          >
            <Clock className="w-4 h-4" />
            ACTIVE ORDERS ({activeOrders.length})
          </button>

          <button
            onClick={() => setActiveTab("COMPLETED")}
            className={`py-2.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${activeTab === "COMPLETED"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/30"
              : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
              }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            COMPLETED ({completedOrders.length})
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-6 no-print">
        {loading && orders.length === 0 ? (
          <div className="py-16 text-center text-stone-400 font-bold animate-pulse">
            Loading Realtime Orders...
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="bg-stone-800/60 rounded-3xl p-12 text-center border border-stone-800 my-4 max-w-md mx-auto">
            <ShoppingBag className="w-12 h-12 text-stone-600 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-stone-300 uppercase">
              No {activeTab} Orders
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              New orders created by customers will appear here automatically in Realtime.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedOrders.map((order) => {
              const formattedTime = new Date(order.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              const isPaid = String(order.payment_status).toLowerCase() === "paid";
              const amountPaid = Number(order.amount_paid || 0);

              return (
                <div
                  key={order.id}
                  className={`bg-stone-800/90 rounded-3xl p-5 border shadow-xl flex flex-col justify-between transition-all duration-300 ${order.status === "NEW"
                    ? "border-[#FE9A00] ring-2 ring-[#FE9A00]/30 bg-stone-800"
                    : order.status === "PREPARING"
                      ? "border-amber-500/80"
                      : order.status === "READY"
                        ? "border-emerald-500 ring-2 ring-emerald-500/30"
                        : "border-stone-700"
                    }`}
                >
                  {/* Card Header: Order Number & Type/Table */}
                  <div>
                    <div className="flex items-center justify-between border-b border-stone-700 pb-3 mb-3">
                      <div>
                        <span className="text-xs text-amber-400 font-black tracking-widest uppercase block">
                          ORDER {order.order_number}
                        </span>
                        <span className="text-[11px] text-stone-400 flex items-center gap-1 font-mono mt-0.5">
                          <Clock className="w-3 h-3 text-stone-500" /> {formattedTime}
                        </span>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1 text-xs font-black rounded-lg uppercase tracking-wider ${order.order_type === "DINE_IN"
                            ? "bg-red-900/80 text-yellow-300 border border-red-700"
                            : "bg-blue-950 text-blue-300 border border-blue-800"
                            }`}
                        >
                          {order.order_type === "DINE_IN"
                            ? `Table #${order.table_number || "N/A"}`
                            : "TAKEAWAY"}
                        </span>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="text-xs space-y-1 mb-3 bg-stone-900/60 p-2.5 rounded-xl border border-stone-700/60 text-stone-300">
                      <div className="flex items-center justify-between font-bold text-stone-200">
                        <div className="flex items-center gap-1.5">
                          <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                          <span>{order.customer_name}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[#FE9A00]">
                          <Phone className="w-3 h-3 text-stone-400" />
                          <span className="text-[11px] font-mono">{order.customer_phone}</span>
                        </div>
                      </div>
                      {order.notes && (
                        <div className="text-[11px] text-amber-300 italic pt-1 border-t border-stone-800">
                          &quot;{order.notes}&quot;
                        </div>
                      )}
                    </div>

                    {/* STATUSES DISPLAY: SEPARATE ORDER STATUS AND PAYMENT STATUS */}
                    <div className="bg-stone-950 p-3 rounded-2xl border border-stone-800/90 mb-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-stone-400 tracking-wider">
                          ORDER STATUS:
                        </span>
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-stone-800 text-amber-300 border border-stone-700">
                          {order.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-stone-800/80 pt-2">
                        <span className="text-[11px] font-black uppercase text-stone-400 tracking-wider">
                          PAYMENT STATUS:
                        </span>
                        <PaymentStatusBadge status={order.payment_status} size="sm" />
                      </div>

                      {order.payment_method && (
                        <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono pt-1">
                          <span>Method:</span>
                          <span className="font-extrabold text-amber-300 uppercase">
                            {order.payment_method} ({order.payment_source || "manual"})
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Order Items List */}
                    <div className="space-y-2 mb-4">
                      <span className="text-[11px] font-extrabold uppercase text-stone-400 tracking-wider block">
                        Ordered Items:
                      </span>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
                        {order.order_items && order.order_items.length > 0 ? (
                          order.order_items.map((item, idx) => (
                            <div
                              key={item.id || idx}
                              className="flex items-center justify-between text-xs font-semibold text-stone-200 bg-stone-900/40 py-1.5 px-2.5 rounded-lg border border-stone-800"
                            >
                              <span>
                                {item.product_name}{" "}
                                <span className="text-amber-400 font-extrabold">
                                  ×{item.quantity}
                                </span>
                              </span>
                              <span className="text-stone-400 font-mono text-[11px]">
                                PKR {item.line_total}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-stone-500 italic">
                            Line items loading...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Total Price & Actions */}
                  <div className="border-t border-stone-700 pt-3 mt-2 space-y-2.5">
                    <div className="flex items-center justify-between font-mono">
                      <div>
                        <span className="text-[10px] text-stone-400 font-extrabold uppercase block">
                          Total Amount
                        </span>
                        <span className="text-lg font-black text-white">
                          PKR {order.total.toLocaleString()}
                        </span>
                      </div>

                      {amountPaid > 0 && !isPaid && (
                        <div className="text-right">
                          <span className="text-[10px] text-amber-400 font-bold uppercase block">
                            Paid / Remaining
                          </span>
                          <span className="text-xs font-extrabold text-amber-300">
                            ₨{amountPaid.toLocaleString()} / ₨{(order.total - amountPaid).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* PAYMENT ACTIONS */}
                    <div className="grid grid-cols-2 gap-2">
                      {!isPaid ? (
                        <button
                          onClick={() => setPaymentOrderForRecord(order)}
                          className="col-span-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <DollarSign className="w-4 h-4 stroke-[3]" />
                          MARK PAYMENT
                        </button>
                      ) : (
                        <button
                          onClick={() => setPaymentOrderForRecord(order)}
                          className="col-span-1 py-2.5 px-3 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 font-extrabold text-[11px] uppercase tracking-wider rounded-xl border border-emerald-700/80 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ADD PAYMENT
                        </button>
                      )}

                      <button
                        onClick={() => setPaymentOrderForDetails(order)}
                        className="col-span-1 py-2.5 px-3 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-stone-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-4 h-4 text-amber-400" />
                        DETAILS
                      </button>
                    </div>

                    {/* Order Workflow Action Button */}
                    {order.status === "NEW" && (
                      <button
                        onClick={() => handleStatusChange(order.id, "ACCEPTED")}
                        disabled={updatingId === order.id}
                        className="w-full py-2.5 px-4 bg-[#FE9A00] hover:bg-amber-500 text-gray-900 font-black text-xs uppercase tracking-wider rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                      >
                        {updatingId === order.id ? (
                          "Updating..."
                        ) : (
                          <>
                            <Check className="w-4 h-4 stroke-[3]" />
                            ACCEPT ORDER
                          </>
                        )}
                      </button>
                    )}

                    {order.status === "ACCEPTED" && (
                      <div className="w-full py-2 px-3 text-center bg-amber-500/20 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 uppercase tracking-wider">
                        ACCEPTED → Sent to Kitchen
                      </div>
                    )}

                    {order.status === "PREPARING" && (
                      <div className="w-full py-2 px-3 text-center bg-blue-500/20 text-blue-300 font-bold text-xs rounded-xl border border-blue-500/30 uppercase tracking-wider animate-pulse">
                        PREPARING IN KITCHEN
                      </div>
                    )}

                    {order.status === "READY" && (
                      <button
                        onClick={() => handleStatusChange(order.id, "COMPLETED")}
                        disabled={updatingId === order.id}
                        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                      >
                        {updatingId === order.id ? (
                          "Updating..."
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            DISPATCH / MARK COMPLETED
                          </>
                        )}
                      </button>
                    )}

                    {/* Print Receipt Action Button */}
                    <button
                      onClick={() => setSelectedOrderForPrint(order)}
                      className="w-full py-2 px-3 bg-stone-800 hover:bg-stone-750 text-amber-400 hover:text-amber-300 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-stone-700/80 active:scale-95"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      PRINT RECEIPT
                    </button>

                  </div>

                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Record Payment Modal */}
      <PaymentModal
        order={paymentOrderForRecord}
        isOpen={Boolean(paymentOrderForRecord)}
        onClose={() => setPaymentOrderForRecord(null)}
        onPaymentSuccess={handlePaymentUpdated}
      />

      {/* Payment Details & History Modal */}
      <PaymentDetailsModal
        order={paymentOrderForDetails}
        isOpen={Boolean(paymentOrderForDetails)}
        onClose={() => setPaymentOrderForDetails(null)}
        onRefreshNeeded={loadOrders}
      />

      {/* Receipt Preview & Printing Modal */}
      <ReceiptPreviewModal
        order={selectedOrderForPrint}
        onClose={() => setSelectedOrderForPrint(null)}
      />
    </div>
  );
}

export default function ReceptionDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin", "reception"]}>
      <AdminLayout>
        <ReceptionDashboardContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}
