"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { OrderType, PlacedOrder } from "@/types/cart";
import {
  ChevronLeft,
  Utensils,
  ShoppingBag,
  CheckCircle2,
  Phone,
  User,
  FileText,
  Hash,
  Loader2,
} from "lucide-react";

export default function CheckoutPage() {
  const { cartItems, isHydrated, getCartTotal, getCartItemCount, placeOrderInSupabase } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("Dine In");
  const [tableNumber, setTableNumber] = useState("");
  const [orderNotes, setOrderNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="animate-pulse flex items-center gap-3 text-zinc-600 font-bold">
          <ShoppingBag className="w-6 h-6 text-[#B32B20]" /> Loading Checkout...
        </div>
      </div>
    );
  }

  const handlePlaceOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (cartItems.length === 0) {
      setErrorMsg("Your cart is empty. Please select products first.");
      return;
    }

    if (!customerName.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }

    if (!customerPhone.trim()) {
      setErrorMsg("Please enter your phone number.");
      return;
    }

    if (orderType === "Dine In" && !tableNumber.trim()) {
      setErrorMsg("Please enter your Table Number for Dine In orders.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Creates real order record in Supabase database & order_items
      const order = await placeOrderInSupabase({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        orderType,
        tableNumber: orderType === "Dine In" ? tableNumber.trim() : undefined,
        notes: orderNotes.trim() || undefined,
      });

      setConfirmedOrder(order);
    } catch (err: unknown) {
      console.error("Order placement error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to place order in database. Please try again.";
      setErrorMsg(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESSFUL REALTIME ORDER CONFIRMATION STATE
  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center font-sans">
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-gray-200/90 max-w-lg w-full text-center">
          
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 uppercase tracking-tight">
            Order Placed Successfully!
          </h1>
          <p className="mt-1 text-sm font-extrabold text-[#B32B20] uppercase tracking-wider">
            Your order <span className="text-zinc-900 font-black">{confirmedOrder.orderNumber}</span> has been received.
          </p>

          {/* Order Brief Box */}
          <div className="my-6 bg-stone-50 rounded-2xl p-4 border border-stone-200 text-left space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-zinc-500 font-bold">Order Number:</span>
              <span className="font-black text-[#B32B20]">{confirmedOrder.orderNumber}</span>
            </div>

            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-zinc-500 font-bold">Order Type:</span>
              <span className="font-extrabold text-zinc-900">{confirmedOrder.customer.orderType}</span>
            </div>

            {confirmedOrder.customer.tableNumber && (
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-zinc-500 font-bold">Table Number:</span>
                <span className="font-extrabold text-zinc-900">Table #{confirmedOrder.customer.tableNumber}</span>
              </div>
            )}

            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-zinc-500 font-bold">Customer Name:</span>
              <span className="font-bold text-zinc-800">{confirmedOrder.customer.name} ({confirmedOrder.customer.phone})</span>
            </div>

            <div className="pt-1">
              <span className="text-zinc-500 font-bold block mb-1">Items Ordered ({confirmedOrder.items.length}):</span>
              <div className="space-y-1">
                {confirmedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-zinc-800 font-semibold text-xs">
                    <span>{item.title} x {item.quantity}</span>
                    <span>PKR {(item.numericPrice * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between border-t border-stone-300 pt-2 font-black text-base text-zinc-900">
              <span>Total Paid:</span>
              <span className="text-[#B32B20]">PKR {confirmedOrder.total.toLocaleString()}.00</span>
            </div>
          </div>

          <p className="text-xs text-zinc-500 mb-6 font-sans">
            Thank you for dining with TableCore! Your order is live on the Reception and Kitchen displays.
          </p>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full bg-[#B32B20] hover:bg-[#962319] text-white font-extrabold text-sm py-4 px-6 rounded-2xl shadow-lg shadow-red-900/20 transition-all duration-200 hover:scale-[1.02] active:scale-95 uppercase tracking-wider"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  // EMPTY CART GUARD IN CHECKOUT
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-sm border border-gray-200 max-w-md w-full">
          <div className="w-16 h-16 bg-red-50 text-[#B32B20] rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h2 className="text-xl font-extrabold text-zinc-900 uppercase">Cart is Empty</h2>
          <p className="text-xs text-zinc-500 mt-2 mb-6">
            Please add items to your cart before proceeding to checkout.
          </p>
          <Link
            href="/"
            className="inline-block w-full py-3.5 px-6 bg-[#B32B20] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const itemCount = getCartItemCount();

  return (
    <div className="min-h-screen bg-gray-50 text-zinc-900 font-sans pb-16">
      {/* Header Bar */}
      <header className="w-full bg-[#B32B20] text-white py-4 px-4 sm:px-8 shadow-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-white hover:text-amber-300 transition-colors font-extrabold text-sm uppercase tracking-wider"
          >
            <ChevronLeft className="w-5 h-5 stroke-[3]" /> Back to Cart
          </Link>

          <h1 className="text-lg sm:text-xl font-extrabold tracking-wider uppercase text-center">
            CHECKOUT
          </h1>

          <div className="w-24 text-right text-xs font-bold text-amber-300 uppercase">
            {itemCount} {itemCount === 1 ? "Item" : "Items"}
          </div>
        </div>
      </header>

      {/* Main Checkout Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <form onSubmit={handlePlaceOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Customer Info & Order Type Form */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Order Type Selection */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
              <h2 className="text-base font-extrabold text-zinc-900 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
                <Utensils className="w-5 h-5 text-[#B32B20]" /> Select Order Type
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setOrderType("Dine In")}
                  className={`py-3.5 px-4 rounded-2xl font-extrabold text-sm tracking-wider uppercase transition-all duration-200 border-2 flex items-center justify-center gap-2 cursor-pointer ${
                    orderType === "Dine In"
                      ? "bg-[#B32B20] text-white border-[#B32B20] shadow-md shadow-red-900/20"
                      : "bg-gray-50 text-zinc-700 border-gray-200 hover:border-[#FE9A00]"
                  }`}
                >
                  <Utensils className="w-4 h-4" /> Dine In
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType("Takeaway")}
                  className={`py-3.5 px-4 rounded-2xl font-extrabold text-sm tracking-wider uppercase transition-all duration-200 border-2 flex items-center justify-center gap-2 cursor-pointer ${
                    orderType === "Takeaway"
                      ? "bg-[#B32B20] text-white border-[#B32B20] shadow-md shadow-red-900/20"
                      : "bg-gray-50 text-zinc-700 border-gray-200 hover:border-[#FE9A00]"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" /> Takeaway
                </button>
              </div>

              {/* Conditional Table Number Field for Dine In */}
              {orderType === "Dine In" && (
                <div className="pt-2">
                  <label className="block text-xs font-extrabold text-zinc-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-[#B32B20]" /> Table Number *
                  </label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => {
                      setTableNumber(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="e.g. 4 or Table 05"
                    className="w-full bg-stone-50 border-2 border-stone-200 rounded-xl p-3 text-sm font-semibold text-zinc-900 focus:outline-none focus:border-[#FE9A00] transition-colors"
                    required={orderType === "Dine In"}
                  />
                </div>
              )}
            </div>

            {/* Customer Details Form */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
              <h2 className="text-base font-extrabold text-zinc-900 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
                <User className="w-5 h-5 text-[#B32B20]" /> Customer Information
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-extrabold text-zinc-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#B32B20]" /> Customer Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="Enter your full name"
                    className="w-full bg-stone-50 border-2 border-stone-200 rounded-xl p-3 text-sm font-semibold text-zinc-900 focus:outline-none focus:border-[#FE9A00] transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block font-extrabold text-zinc-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#B32B20]" /> Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="e.g. +92 300 1234567"
                    className="w-full bg-stone-50 border-2 border-stone-200 rounded-xl p-3 text-sm font-semibold text-zinc-900 focus:outline-none focus:border-[#FE9A00] transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block font-extrabold text-zinc-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#B32B20]" /> Special Instructions / Order Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="e.g. Extra spicy, no mayo, less ice in beverage..."
                    className="w-full bg-stone-50 border-2 border-stone-200 rounded-xl p-3 text-sm font-semibold text-zinc-900 focus:outline-none focus:border-[#FE9A00] transition-colors resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Error Message Display */}
            {errorMsg && (
              <div className="p-3.5 bg-red-100 border-2 border-red-400 text-red-700 text-xs sm:text-sm font-extrabold rounded-2xl text-center">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Right Column: Order Summary & Place Order Button */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-gray-200 shadow-md sticky top-24 space-y-5">
            <h2 className="text-base font-extrabold text-zinc-900 uppercase tracking-wider border-b border-gray-100 pb-3">
              Order Summary ({cartItems.length} Items)
            </h2>

            {/* Order Items List */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {cartItems.map((item) => {
                const lineTotal = item.numericPrice * item.quantity;
                return (
                  <div key={item.id} className="flex items-start justify-between gap-3 text-xs sm:text-sm py-1 border-b border-stone-100 last:border-0">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="relative w-10 h-10 rounded-lg bg-gray-50 border border-gray-200 p-0.5 flex-shrink-0 flex items-center justify-center">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="40px"
                          className="object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-zinc-800 truncate leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.price} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-zinc-900 flex-shrink-0">
                      PKR {lineTotal.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Totals Breakdown */}
            <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-bold text-zinc-800">PKR {subtotal.toLocaleString()}.00</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Service / Taxes</span>
                <span className="font-bold text-emerald-700">Included</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-zinc-900">
                <span className="font-black text-base uppercase">Final Total</span>
                <span className="font-black text-2xl text-[#B32B20]">
                  PKR {subtotal.toLocaleString()}.00
                </span>
              </div>
            </div>

            {/* PLACE ORDER BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 bg-[#B32B20] hover:bg-[#962319] disabled:bg-stone-400 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-red-900/25 transition-all duration-200 hover:scale-[1.02] active:scale-95 uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  PLACING ORDER...
                </>
              ) : (
                "PLACE ORDER"
              )}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}
