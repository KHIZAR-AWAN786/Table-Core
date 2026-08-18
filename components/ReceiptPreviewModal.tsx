"use client";

import React from "react";
import { SupabaseOrder } from "@/types/cart";
import { Printer, X, AlertTriangle } from "lucide-react";

interface ReceiptPreviewModalProps {
  order: SupabaseOrder | null;
  onClose: () => void;
}

export default function ReceiptPreviewModal({
  order,
  onClose,
}: ReceiptPreviewModalProps) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const hasItems = order.order_items && order.order_items.length > 0;

  // Date formatting from actual order created_at timestamp
  let formattedDate = "";
  let formattedTime = "";
  if (order.created_at) {
    const d = new Date(order.created_at);
    formattedDate = d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    formattedTime = d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  // Format table number with leading zero if numeric
  const displayTable =
    order.table_number && !isNaN(Number(order.table_number))
      ? String(order.table_number).padStart(2, "0")
      : order.table_number || "N/A";

  const customerName = order.customer_name?.trim();
  const customerPhone = order.customer_phone?.trim();
  const hasCustomerInfo = Boolean(customerName || customerPhone);

  const notes = order.notes?.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto print-backdrop">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col no-print max-h-[90vh]">
        {/* Screen Header */}
        <div className="bg-stone-800 px-6 py-4 border-b border-stone-700 flex items-center justify-between no-print">
          <div>
            <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Printer className="w-5 h-5 text-amber-400" />
              RECEIPT PREVIEW
            </h3>
            <p className="text-xs text-stone-400 font-medium">
              80mm Thermal Receipt Format • Order {order.order_number}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white bg-stone-700/50 hover:bg-stone-700 rounded-xl transition-colors cursor-pointer"
            title="Close Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Screen Preview Container */}
        <div className="p-6 overflow-y-auto bg-stone-950 flex justify-center items-start flex-1">
          {!hasItems ? (
            <div className="bg-red-950/60 border border-red-800 text-red-200 p-6 rounded-2xl text-center max-w-sm my-8">
              <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-2" />
              <h4 className="font-bold text-sm uppercase mb-1">
                Incomplete Order Data
              </h4>
              <p className="text-xs text-red-300">
                Unable to generate receipt. Order information is incomplete.
              </p>
            </div>
          ) : (
            /* Printable Thermal Receipt Card */
            <div
              id="printable-receipt"
              className="bg-white text-black font-mono text-[12px] leading-snug p-4 w-full max-w-[320px] shadow-2xl rounded border border-stone-200 select-text"
            >
              {/* Receipt Top Header */}
              <div className="text-center font-bold tracking-tight">
                <div>================================</div>
                <div className="text-[14px] font-black uppercase tracking-wider py-0.5">
                  TABLECORE
                </div>
                <div className="text-[11px] uppercase tracking-wider">
                  RESTAURANT & CAFE
                </div>
                <div>================================</div>
              </div>

              {/* Order Meta */}
              <div className="my-3 space-y-0.5">
                <div className="font-bold text-[13px]">
                  Order {order.order_number}
                </div>
                <div>Date: {formattedDate}</div>
                <div>Time: {formattedTime}</div>
              </div>

              {/* Order Type & Table */}
              <div className="my-2 py-1 border-t border-b border-dashed border-stone-400">
                {order.order_type === "DINE_IN" ? (
                  <>
                    <div>Table: {displayTable}</div>
                    <div>Type: DINE IN</div>
                  </>
                ) : (
                  <div>Type: TAKEAWAY</div>
                )}
              </div>

              {/* Customer Info (Only if present) */}
              {hasCustomerInfo && (
                <div className="my-2 pb-2 border-b border-dashed border-stone-400">
                  {customerName && <div>Customer: {customerName}</div>}
                  {customerPhone && <div>Phone: {customerPhone}</div>}
                </div>
              )}

              {/* Items Header */}
              <div className="my-2">
                <div className="border-t border-b border-stone-800 py-1 font-bold flex justify-between">
                  <span className="w-7/12 text-left">ITEM</span>
                  <span className="w-2/12 text-center">QTY</span>
                  <span className="w-3/12 text-right">AMT</span>
                </div>

                {/* Items List */}
                <div className="py-1 space-y-1.5 border-b border-stone-800">
                  {order.order_items?.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex justify-between items-start"
                    >
                      <span className="w-7/12 text-left pr-1 leading-tight break-words">
                        {item.product_name}
                      </span>
                      <span className="w-2/12 text-center">
                        {item.quantity}
                      </span>
                      <span className="w-3/12 text-right">
                        {item.line_total?.toLocaleString() ?? "0"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Section */}
              <div className="my-2 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{order.subtotal?.toLocaleString() ?? "0"}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span>
                  <span>0</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Discount</span>
                  <span>0</span>
                </div>
                <div className="border-t border-b border-stone-800 py-1 font-bold flex justify-between text-[13px]">
                  <span>TOTAL</span>
                  <span>PKR {order.total?.toLocaleString() ?? "0"}</span>
                </div>
              </div>

              {/* Payment Section */}
              <div className="my-2 py-1.5 border-t border-b border-dashed border-stone-400 font-bold uppercase space-y-0.5">
                <div className="flex justify-between">
                  <span>PAYMENT STATUS:</span>
                  <span>{String(order.payment_status || "UNPAID").toUpperCase().replace("_", " ")}</span>
                </div>

                {order.payment_method && (
                  <div className="flex justify-between font-normal text-[11px]">
                    <span>METHOD:</span>
                    <span>{String(order.payment_method).toUpperCase()}</span>
                  </div>
                )}

                {order.amount_paid !== undefined && order.amount_paid > 0 && (
                  <div className="flex justify-between font-normal text-[11px]">
                    <span>PAID:</span>
                    <span>PKR {Number(order.amount_paid).toLocaleString()}</span>
                  </div>
                )}

                {order.amount_paid !== undefined && order.amount_paid < order.total && (
                  <div className="flex justify-between font-bold text-[11px] text-stone-800">
                    <span>REMAINING:</span>
                    <span>PKR {Math.max(0, order.total - order.amount_paid).toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Order Notes (Only if present) */}
              {notes && (
                <div className="my-2 pt-1 border-t border-dashed border-stone-400">
                  <div className="font-bold text-[11px] uppercase border-b border-dashed border-stone-400 pb-0.5 mb-1">
                    ORDER NOTES
                  </div>
                  <div className="italic text-[11px] break-words">{notes}</div>
                </div>
              )}

              {/* Receipt Footer */}
              <div className="text-center mt-4 pt-2 border-t border-stone-800">
                <div className="font-semibold">Thank you for your order!</div>
                <div>================================</div>
              </div>
            </div>
          )}
        </div>

        {/* Screen Footer Action Buttons */}
        <div className="bg-stone-800 px-6 py-4 border-t border-stone-700 flex items-center justify-end gap-3 no-print">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-700 hover:bg-stone-600 text-stone-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            CLOSE
          </button>
          <button
            onClick={handlePrint}
            disabled={!hasItems}
            className={`px-6 py-2.5 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer ${
              hasItems
                ? "bg-[#FE9A00] hover:bg-amber-500 text-gray-900 active:scale-95"
                : "bg-stone-700 text-stone-500 cursor-not-allowed"
            }`}
          >
            <Printer className="w-4 h-4" />
            PRINT
          </button>
        </div>
      </div>
    </div>
  );
}
