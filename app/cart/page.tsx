"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { ChevronLeft, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    cartItems,
    isHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    getCartTotal,
    getCartItemCount,
  } = useCart();

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="animate-pulse flex items-center gap-3 text-zinc-600 font-bold">
          <ShoppingBag className="w-6 h-6 text-[#B32B20]" /> Loading Cart...
        </div>
      </div>
    );
  }

  const totalPrice = getCartTotal();
  const itemCount = getCartItemCount();

  return (
    <div className="min-h-screen bg-gray-50 text-zinc-900 font-sans pb-16">
      {/* Header Bar */}
      <header className="w-full bg-[#B32B20] text-white py-4 px-4 sm:px-8 shadow-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white hover:text-amber-300 transition-colors font-extrabold text-sm uppercase tracking-wider"
          >
            <ChevronLeft className="w-5 h-5 stroke-[3]" /> Back to Menu
          </Link>

          <h1 className="text-lg sm:text-xl font-extrabold tracking-wider uppercase font-sans text-center">
            YOUR CART
          </h1>

          <div className="w-24 text-right">
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-amber-200 hover:text-white underline font-semibold transition-colors"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Cart Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {cartItems.length === 0 ? (
          /* EMPTY CART STATE */
          <div className="bg-white rounded-3xl p-8 sm:p-14 text-center shadow-sm border border-gray-200/80 max-w-lg mx-auto my-8">
            <div className="w-20 h-20 bg-red-50 text-[#B32B20] rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
              <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-zinc-800 uppercase tracking-tight">
              Your Cart is Empty
            </h2>
            <p className="mt-2 text-sm text-zinc-500 font-sans leading-relaxed">
              Looks like you haven&apos;t selected any delicious deals or burgers yet.
            </p>

            <div className="mt-8">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 bg-[#B32B20] hover:bg-[#962319] text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-lg shadow-red-900/20 transition-all duration-200 hover:scale-105 active:scale-95 uppercase tracking-wider"
              >
                Explore Menu & Order Now
              </Link>
            </div>
          </div>
        ) : (
          /* POPULATED CART LAYOUT */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                <h2 className="text-base font-extrabold text-zinc-800 uppercase tracking-wider">
                  Selected Items ({itemCount})
                </h2>
                <span className="text-xs text-zinc-500 font-semibold">
                  Review & edit your items
                </span>
              </div>

              {cartItems.map((item) => {
                const lineTotal = item.numericPrice * item.quantity;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-200 hover:border-[#FE9A00]"
                  >
                    {/* Thumbnail + Title */}
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-50 border border-gray-200 p-1 flex-shrink-0 flex items-center justify-center">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-contain"
                        />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-zinc-900 text-sm sm:text-base leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#B32B20] font-extrabold mt-0.5">
                          {item.price}
                        </p>
                      </div>
                    </div>

                    {/* Quantity Controls & Line Total & Remove */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                      {/* Quantity Selector */}
                      <div className="flex items-center border-2 border-gray-200 rounded-xl bg-stone-50 overflow-hidden">
                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-red-600 hover:text-white font-bold transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-extrabold text-sm text-zinc-900 select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => increaseQuantity(item.id)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-emerald-700 hover:text-white font-bold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="text-right min-w-[90px]">
                        <span className="text-[10px] text-zinc-400 uppercase font-bold block">
                          Total
                        </span>
                        <span className="text-sm sm:text-base font-black text-zinc-900">
                          PKR {lineTotal.toLocaleString()}
                        </span>
                      </div>

                      {/* Trash Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-2 text-zinc-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#B32B20] hover:text-[#962319] uppercase tracking-wider"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[3]" /> Add More Items
                </Link>
              </div>
            </div>

            {/* Right Column: Order Summary Box */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-gray-200 shadow-md sticky top-24">
              <h2 className="text-base font-extrabold text-zinc-900 uppercase tracking-wider border-b border-gray-100 pb-3 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Total Items</span>
                  <span className="font-bold text-zinc-800">{itemCount}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-zinc-800">
                    PKR {totalPrice.toLocaleString()}.00
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Delivery / Dine-in Tax</span>
                  <span className="font-bold text-emerald-700">FREE</span>
                </div>

                <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center">
                  <span className="font-black text-base text-zinc-900 uppercase">
                    Total
                  </span>
                  <span className="font-black text-xl text-[#B32B20]">
                    PKR {totalPrice.toLocaleString()}.00
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => router.push("/checkout")}
                  className="w-full py-4 px-6 bg-[#B32B20] hover:bg-[#962319] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-red-900/20 transition-all duration-200 hover:scale-[1.02] active:scale-95 uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  PROCEED TO CHECKOUT
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  href="/"
                  className="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-zinc-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center uppercase tracking-wider text-center block"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
