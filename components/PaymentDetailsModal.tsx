"use client";

import React, { useState } from "react";
import { SupabaseOrder, PaymentTransaction } from "@/types/cart";
import PaymentStatusBadge from "@/components/PaymentStatusBadge";
import { refundOrVoidPaymentTransaction } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import {
  X,
  Clock,
  Banknote,
  CreditCard,
  Globe,
  FileText,
  User,
  RotateCcw,
  Ban,
  AlertTriangle,
  History,
} from "lucide-react";

interface PaymentDetailsModalProps {
  order: SupabaseOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onRefreshNeeded?: () => void;
}

export default function PaymentDetailsModal({
  order,
  isOpen,
  onClose,
  onRefreshNeeded,
}: PaymentDetailsModalProps) {
  const { staffProfile } = useAuth();
  const [confirmAction, setConfirmAction] = useState<{
    txId: string;
    action: "refunded" | "voided";
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !order) return null;

  const orderTotal = Number(order.total || 0);
  const totalPaid = Number(order.amount_paid || 0);
  const remaining = Math.max(0, orderTotal - totalPaid);

  const transactions: PaymentTransaction[] = order.payment_transactions || [];
  const isAdmin = staffProfile?.role === "admin";

  const handleRefundOrVoidConfirm = async () => {
    if (!confirmAction) return;
    setIsProcessing(true);
    try {
      const success = await refundOrVoidPaymentTransaction(
        confirmAction.txId,
        confirmAction.action
      );
      if (success && onRefreshNeeded) {
        onRefreshNeeded();
      }
    } catch (err) {
      console.error("Refund/Void failed:", err);
    } finally {
      setIsProcessing(false);
      setConfirmAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col my-8">
        
        {/* Header */}
        <div className="bg-stone-800 px-6 py-4 border-b border-stone-700 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black tracking-widest text-amber-400 uppercase block">
              TABLECORE
            </span>
            <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
              <History className="w-5 h-5 text-amber-400" />
              PAYMENT DETAILS & HISTORY
            </h3>
            <p className="text-xs text-stone-400 font-medium">
              Order {order.order_number} • Customer: {order.customer_name}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white bg-stone-700/50 hover:bg-stone-700 rounded-xl transition-colors cursor-pointer"
            title="Close Details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-zinc-100 overflow-y-auto max-h-[75vh]">
          
          {/* Summary Box */}
          <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-3 font-mono">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <span className="text-xs text-stone-400 font-bold uppercase">
                Payment Status
              </span>
              <PaymentStatusBadge status={order.payment_status} size="md" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase block">
                  Order Total
                </span>
                <span className="text-sm font-black text-white">
                  PKR {orderTotal.toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase block">
                  Total Paid
                </span>
                <span className="text-sm font-black text-emerald-400">
                  PKR {totalPaid.toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-amber-400 font-bold uppercase block">
                  Remaining
                </span>
                <span className="text-sm font-black text-amber-400">
                  PKR {remaining.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Transaction History Ledger */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-400 flex items-center justify-between">
              <span>Payment History ({transactions.length} Transactions)</span>
            </h4>

            {transactions.length === 0 ? (
              <div className="bg-stone-950 p-6 rounded-2xl border border-stone-800 text-center text-xs text-stone-500 italic">
                No payment transactions recorded for this order yet.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => {
                  const txDate = new Date(tx.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  });
                  const fullDate = new Date(tx.created_at).toLocaleDateString([], {
                    day: "2-digit",
                    month: "short",
                  });

                  const methodUpper = String(tx.payment_method).toUpperCase();

                  return (
                    <div
                      key={tx.id}
                      className={`p-4 rounded-2xl border text-xs space-y-2.5 transition-all ${
                        tx.payment_status === "refunded"
                          ? "bg-purple-950/20 border-purple-800/60 opacity-75"
                          : tx.payment_status === "voided"
                          ? "bg-stone-950 border-stone-800 opacity-60 line-through text-stone-500"
                          : "bg-stone-950 border-stone-800 text-stone-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-mono font-black text-sm text-amber-400">
                          {methodUpper === "CASH" ? (
                            <Banknote className="w-4 h-4 text-emerald-400" />
                          ) : methodUpper === "CARD" ? (
                            <CreditCard className="w-4 h-4 text-blue-400" />
                          ) : (
                            <Globe className="w-4 h-4 text-purple-400" />
                          )}
                          <span>PKR {Number(tx.amount).toLocaleString()} — {methodUpper}</span>
                        </div>

                        <PaymentStatusBadge status={tx.payment_status} size="sm" />
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-400 border-t border-stone-800/80 pt-2 font-mono">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-500" />
                          <span>Recorded: {fullDate} at {txDate}</span>
                        </div>

                        <div className="flex items-center gap-1 justify-end">
                          <User className="w-3 h-3 text-stone-500" />
                          <span>Source: {tx.payment_source || "manual"}</span>
                        </div>

                        {tx.payment_reference && (
                          <div className="col-span-2 flex items-center gap-1 text-stone-300">
                            <FileText className="w-3 h-3 text-amber-400" />
                            <span>Ref: {tx.payment_reference}</span>
                          </div>
                        )}

                        {tx.notes && (
                          <div className="col-span-2 italic text-amber-300/80 pt-0.5">
                            &quot;{tx.notes}&quot;
                          </div>
                        )}
                      </div>

                      {/* Admin Actions: Refund / Void */}
                      {isAdmin && tx.payment_status === "paid" && (
                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-stone-800/60">
                          <button
                            onClick={() => setConfirmAction({ txId: tx.id, action: "refunded" })}
                            className="px-2.5 py-1 bg-purple-950/80 hover:bg-purple-900 text-purple-300 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border border-purple-800 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            REFUND
                          </button>

                          <button
                            onClick={() => setConfirmAction({ txId: tx.id, action: "voided" })}
                            className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border border-stone-700 cursor-pointer"
                          >
                            <Ban className="w-3 h-3" />
                            VOID
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Refund/Void Confirmation Dialog */}
          {confirmAction && (
            <div className="p-4 bg-amber-950/80 border-2 border-amber-600/80 rounded-2xl text-amber-100 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-extrabold text-xs uppercase tracking-wider">
                    Confirm {confirmAction.action.toUpperCase()}
                  </h5>
                  <p className="text-xs text-amber-200 mt-0.5">
                    Are you sure you want to mark this transaction as{" "}
                    <strong className="uppercase">{confirmAction.action}</strong>? This will automatically update the order total paid and payment status.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="px-3 py-1.5 bg-stone-800 text-stone-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRefundOrVoidConfirm}
                  disabled={isProcessing}
                  className="px-4 py-1.5 bg-amber-500 text-gray-950 text-xs font-black uppercase rounded-lg shadow cursor-pointer"
                >
                  {isProcessing ? "Processing..." : `Confirm ${confirmAction.action.toUpperCase()}`}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-stone-800 px-6 py-4 border-t border-stone-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-700 hover:bg-stone-600 text-stone-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            CLOSE
          </button>
        </div>

      </div>
    </div>
  );
}
