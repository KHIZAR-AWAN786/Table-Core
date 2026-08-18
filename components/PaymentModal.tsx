"use client";

import React, { useState, useEffect } from "react";
import { SupabaseOrder, PaymentMethod, PaymentSource } from "@/types/cart";
import { recordOrderPayment } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import {
  X,
  CreditCard,
  Banknote,
  Globe,
  HelpCircle,
  AlertCircle,
  Loader2,
  DollarSign,
} from "lucide-react";

interface PaymentModalProps {
  order: SupabaseOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess?: (updatedOrder: SupabaseOrder) => void;
}

export default function PaymentModal({
  order,
  isOpen,
  onClose,
  onPaymentSuccess,
}: PaymentModalProps) {
  const { staffProfile } = useAuth();
  const [amountInput, setAmountInput] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentSource, setPaymentSource] = useState<PaymentSource>("manual");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [paymentNotes, setPaymentNotes] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Calculate order balance
  const orderTotal = Number(order?.total || 0);
  const amountPaidSoFar = Number(order?.amount_paid || 0);
  const remainingBalance = Math.max(0, orderTotal - amountPaidSoFar);

  useEffect(() => {
    if (order && isOpen) {
      setAmountInput(String(remainingBalance > 0 ? remainingBalance : orderTotal));
      setPaymentMethod("cash");
      setPaymentSource("manual");
      setPaymentReference("");
      setPaymentNotes("");
      setErrorMsg("");
    }
  }, [order, isOpen, remainingBalance, orderTotal]);

  if (!isOpen || !order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const payAmount = Number(amountInput);

    if (isNaN(payAmount) || payAmount <= 0) {
      setErrorMsg("Please enter a valid payment amount greater than 0.");
      return;
    }

    if (payAmount > remainingBalance + 0.01) {
      setErrorMsg(
        `Payment amount (PKR ${payAmount.toLocaleString()}) cannot exceed the remaining balance of PKR ${remainingBalance.toLocaleString()}.`
      );
      return;
    }

    if (!paymentMethod) {
      setErrorMsg("Please select a payment method.");
      return;
    }

    setIsSubmitting(true);

    try {
      const updatedOrder = await recordOrderPayment({
        orderId: order.id,
        amount: payAmount,
        paymentMethod,
        paymentSource,
        paymentReference: paymentReference.trim() || undefined,
        notes: paymentNotes.trim() || undefined,
        staffId: staffProfile?.id,
      });

      if (onPaymentSuccess) {
        onPaymentSuccess(updatedOrder);
      }
      onClose();
    } catch (err: unknown) {
      console.error("Payment recording error:", err);
      const msg = err instanceof Error ? err.message : "Failed to record payment.";
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col my-8">
        
        {/* Header */}
        <div className="bg-[#B32B20] px-6 py-4 border-b border-red-900 flex items-center justify-between text-white">
          <div>
            <span className="text-[10px] font-black tracking-widest text-amber-300 uppercase block">
              TABLECORE
            </span>
            <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-300" />
              RECORD PAYMENT
            </h3>
            <p className="text-xs text-red-200 font-semibold mt-0.5">
              Order {order.order_number} • Customer: {order.customer_name}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-white hover:bg-red-950/60 rounded-xl transition-colors cursor-pointer"
            title="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-zinc-100">

          {/* Amount Summary Cards */}
          <div className="grid grid-cols-3 gap-2 bg-stone-950 p-3 rounded-2xl border border-stone-800 text-center font-mono">
            <div>
              <span className="text-[10px] text-stone-400 font-bold uppercase block">
                Total
              </span>
              <span className="text-sm font-black text-white">
                ₨{orderTotal.toLocaleString()}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-stone-400 font-bold uppercase block">
                Paid
              </span>
              <span className="text-sm font-black text-emerald-400">
                ₨{amountPaidSoFar.toLocaleString()}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase block">
                Remaining
              </span>
              <span className="text-sm font-black text-amber-400">
                ₨{remainingBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Input: Amount to Pay */}
          <div>
            <label className="block text-xs font-black text-stone-300 uppercase tracking-wider mb-1">
              Amount to Pay (PKR) *
            </label>
            <input
              type="number"
              step="any"
              min="1"
              max={remainingBalance}
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder={`Enter amount (Max ₨${remainingBalance})`}
              className="w-full bg-stone-950 border-2 border-stone-700 rounded-xl p-3 text-lg font-black font-mono text-white focus:outline-none focus:border-amber-500 transition-colors"
              required
            />
            {remainingBalance < orderTotal && (
              <p className="text-[11px] text-amber-400/90 mt-1 font-semibold">
                Partial payment detected. Remaining balance: PKR {remainingBalance.toLocaleString()}
              </p>
            )}
          </div>

          {/* Input: Payment Method Selection */}
          <div>
            <label className="block text-xs font-black text-stone-300 uppercase tracking-wider mb-2">
              Payment Method *
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Cash */}
              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={`py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  paymentMethod === "cash"
                    ? "bg-amber-500 text-gray-950 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700"
                }`}
              >
                <Banknote className="w-4 h-4" />
                CASH
              </button>

              {/* Card */}
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  paymentMethod === "card"
                    ? "bg-amber-500 text-gray-950 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                CARD
              </button>

              {/* Online */}
              <button
                type="button"
                onClick={() => setPaymentMethod("online")}
                className={`py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  paymentMethod === "online"
                    ? "bg-amber-500 text-gray-950 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700"
                }`}
              >
                <Globe className="w-4 h-4" />
                ONLINE
              </button>

              {/* Other */}
              <button
                type="button"
                onClick={() => setPaymentMethod("other")}
                className={`py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  paymentMethod === "other"
                    ? "bg-amber-500 text-gray-950 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                OTHER
              </button>
            </div>
          </div>

          {/* Input: Payment Source */}
          <div>
            <label className="block text-xs font-black text-stone-300 uppercase tracking-wider mb-1.5">
              Payment Source
            </label>
            <div className="flex items-center gap-4 bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-xs font-bold">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentSource"
                  checked={paymentSource === "manual"}
                  onChange={() => setPaymentSource("manual")}
                  className="accent-amber-500"
                />
                <span>Manual (POS / Desk)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentSource"
                  checked={paymentSource === "online"}
                  onChange={() => setPaymentSource("online")}
                  className="accent-amber-500"
                />
                <span>Online Gateway</span>
              </label>
            </div>
          </div>

          {/* Input: Payment Reference */}
          <div>
            <label className="block text-xs font-extrabold text-stone-300 uppercase tracking-wider mb-1">
              Payment Reference (Optional)
            </label>
            <input
              type="text"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              placeholder="e.g. Card Slip #, Transaction ID..."
              className="w-full bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs font-semibold text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Input: Payment Notes */}
          <div>
            <label className="block text-xs font-extrabold text-stone-300 uppercase tracking-wider mb-1">
              Payment Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              placeholder="e.g. Customer requested cash receipt..."
              className="w-full bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs font-semibold text-white focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>

          {/* Error Message Alert */}
          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs font-bold rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-stone-700 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  CONFIRMING...
                </>
              ) : (
                "CONFIRM PAYMENT"
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
