"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function SelectedCartBar() {
  const router = useRouter();
  const { cartItems, removeItem, getCartTotal, getCartItemCount } = useCart();

  if (!cartItems || cartItems.length === 0) return null;

  const totalPrice = getCartTotal();
  const itemCount = getCartItemCount();
  // Original comparison price for strikethrough display
  const originalPrice = Math.round(totalPrice * 1.25);

  const handleGoToCart = () => {
    router.push("/cart");
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-10px_25px_rgba(0,0,0,0.15)] transition-all duration-300 px-3 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-row items-center justify-between gap-2 sm:gap-6">

        {/* Left Side: Selected Items Thumbnails Row */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-1 px-1 custom-scroll">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-white border border-gray-300 shadow-sm flex items-center justify-center p-1 flex-shrink-0 group hover:border-[#FE9A00] transition-colors"
              title={`${item.title} (x${item.quantity})`}
            >
              {/* Remove Button (Small 'x' badge on top right corner) */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item.id);
                }}
                aria-label={`Remove ${item.title}`}
                className="absolute -top-1.5 -right-1.5 w-4 sm:w-5 h-4 sm:h-5 bg-zinc-900 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] shadow cursor-pointer transition-all duration-200 z-10 hover:scale-110"
              >
                <X className="w-3 h-3 stroke-[3]" />
              </button>

              {/* Quantity badge if quantity > 1 */}
              {item.quantity > 1 && (
                <span className="absolute -bottom-1 -right-1 bg-[#FE9A00] text-gray-900 font-extrabold text-[9px] px-1.5 py-0.2 rounded-full shadow border border-white z-10">
                  x{item.quantity}
                </span>
              )}

              {/* Product Thumbnail Image */}
              <div className="relative w-full h-full">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Right Side: Total Items, Total Price & ADD TO CART Button */}
        <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
          {/* Price Calculation & Item Count Display */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] sm:text-xs text-gray-500 font-bold uppercase tracking-wider">
              {itemCount} {itemCount === 1 ? "Item" : "Items"}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] sm:text-xs text-gray-400 line-through font-semibold hidden sm:inline">
                PKR {originalPrice.toLocaleString()}.00
              </span>
              <span className="text-sm sm:text-xl font-black text-zinc-900 tracking-tight leading-tight">
                PKR {totalPrice.toLocaleString()}.00
              </span>
            </div>
          </div>

          {/* ADD TO CART Button -> Navigates to /cart */}
          <button
            onClick={handleGoToCart}
            className="py-3 px-4 sm:px-8 rounded-xl font-extrabold text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-95 whitespace-nowrap bg-[#B32B20] hover:bg-[#962319] text-white shadow-red-900/20"
          >
            <ShoppingBag className="w-4 h-4" />
            ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}
