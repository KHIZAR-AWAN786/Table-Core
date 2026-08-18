"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface HotBeverageItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_HOT_BEVERAGES: HotBeverageItem[] = [
  {
    id: "tea-regular",
    title: "Tea Regular",
    description:
      "A comforting warm cup of freshly brewed tea, perfectly balanced with smooth milk and sugar.",
    price: "PKR 140",
    image: "/hot-beverages/1.jpg",
    alt: "Tea Regular",
  },
  {
    id: "karak-tea-regular",
    title: "Karak Tea Regular",
    description:
      "Strong, bold, and rich – our Karak Tea Regular is brewed with black tea leaves and condensed milk for deep flavor.",
    price: "PKR 170",
    image: "/hot-beverages/1.jpg",
    alt: "Karak Tea Regular",
  },
  {
    id: "cardamom-tea-regular",
    title: "Cardamom Tea Regular",
    description:
      "Infused with fragrant green cardamom pods, this milk tea delivers an aromatic, relaxing warmth in every sip.",
    price: "PKR 190",
    image: "/hot-beverages/1.jpg",
    alt: "Cardamom Tea Regular",
  },
  {
    id: "coffee-cappuccino-regular",
    title: "Coffee Cappuccino Regular",
    description:
      "Rich espresso topped with a smooth, velvety layer of foamed milk – crafted to energize your senses.",
    price: "PKR 350",
    image: "/hot-beverages/1.jpg",
    alt: "Coffee Cappuccino Regular",
  },
  {
    id: "coffee-latte-regular",
    title: "Coffee Latte Regular",
    description:
      "Smooth espresso combined with generous steamed milk, creating a light, creamy coffee drink.",
    price: "PKR 350",
    image: "/hot-beverages/1.jpg",
    alt: "Coffee Latte Regular",
  },
];

interface HotBeveragesSectionProps {
  items?: HotBeverageItem[];
  title?: string;
  onSelectItem?: (item: HotBeverageItem, selectedItems: HotBeverageItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function HotBeveragesSection({
  items = DEFAULT_HOT_BEVERAGES,
  title = "HOT BEVERAGES",
  onSelectItem,
  selectedItemIds,
}: HotBeveragesSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: HotBeverageItem) => {
    if (selectedItemIds === undefined) {
      setInternalIds((prev) =>
        prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
      );
    }
    if (onSelectItem) {
      onSelectItem(item, []);
    }
  };

  return (
    <section className="w-full bg-white overflow-hidden shadow-sm">
      {/* Red Banner Header */}
      <div className="w-full bg-[#B32B20] py-3 px-4 text-center">
        <h2 className="text-white font-extrabold text-base sm:text-lg md:text-xl tracking-wider uppercase font-sans">
          {title}
        </h2>
      </div>

      {/* 5 Cards Responsive Grid Container */}
      <div className="mx-auto px-3 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {items.slice(0, 5).map((item) => {
            const isSelected = activeIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`flex flex-col justify-between w-full bg-white rounded-2xl p-3.5 border transition-all duration-300 cursor-pointer ${isSelected
                  ? "border-[#FE9A00] ring-4 ring-[#FE9A00]/40 shadow-xl scale-[1.01]"
                  : "border-gray-200 shadow-sm hover:border-[#FE9A00] hover:shadow-md"
                  }`}
              >
                {/* Product Image Container */}
                <div className="relative w-full aspect-square bg-white rounded-xl overflow-hidden mb-3 p-2 flex items-center justify-center group">
                  <div className="relative w-full h-full">
                    <Image
                      src={item.image}
                      alt={item.alt || item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-contain object-center transform transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {item.badge && (
                    <span className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold uppercase bg-red-600 text-yellow-300 rounded-md shadow-md">
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Middle Info */}
                <div className="flex-1 flex flex-col mb-4">
                  <h3 className="text-zinc-800 font-bold text-sm sm:text-base tracking-tight leading-snug line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-zinc-500 text-xs leading-relaxed line-clamp-3 font-sans min-h-[44px]">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Action Area */}
                <div className="flex items-center w-full rounded-xl overflow-hidden border-2 border-[#B32B20]">
                  <div className="flex-1 bg-white text-[#B32B20] font-extrabold text-[11px] sm:text-xs py-2 px-1.5 text-center border-r-2 border-[#B32B20] select-none whitespace-nowrap">
                    {item.price}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(item);
                    }}
                    className={`flex-[1.1] py-2 px-1.5 font-extrabold text-[11px] sm:text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${isSelected
                      ? "bg-[#FE9A00] hover:bg-amber-600 text-gray-900"
                      : "bg-[#B32B20] hover:bg-[#962319] text-white"
                      }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        SELECTED
                      </>
                    ) : (
                      "SELECT"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
