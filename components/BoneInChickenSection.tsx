"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface ChickenItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_4_CHICKEN_ITEMS: ChickenItem[] = [
  {
    id: "drum-sticks",
    title: "Drum Sticks",
    price: "PKR 850",
    description:
      "Satisfy your cravings with 5 pcs Crispy Fried Chicken Drum Sticks, made from juicy chicken legs coated in a secret crispy marinade.",
    image: "/bone-in-chicken/drum-sticks.png",
    alt: "Drum Sticks - 5 Pcs Crispy Fried Chicken Drum Sticks",
  },
  {
    id: "3-pcs-fried-chicken",
    title: "3 Pcs Fried Chicken",
    price: "PKR 790",
    description:
      "Enjoy the perfect balance of crunch and flavor with 3 Pcs Crispy Fried Chicken, made from tender chicken pieces.",
    image: "/bone-in-chicken/3-pcs.png",
    alt: "3 Pcs Crispy Fried Chicken",
  },
  {
    id: "9-pcs-fried-chicken",
    title: "9 Pcs Fried Chicken",
    price: "PKR 2,090",
    description:
      "Make every meal memorable with our Share Bucket – 9 Pcs Crispy Fried Chicken, featuring nine generous, golden crispy pieces.",
    image: "/bone-in-chicken/9-pcs.png",
    alt: "9 Pcs Share Bucket Fried Chicken",
  },
  {
    id: "chicken-n-chips-1pc",
    title: "Chicken n Chips 1 Pc",
    price: "PKR 500",
    description:
      "Enjoy a timeless comfort meal with Chicken & Chips (1 Pc), featuring one piece of crispy fried chicken and golden fries with ketchup dip.",
    image: "/bone-in-chicken/chicken-n-chips.png",
    alt: "Chicken n Chips 1 Pc - Crispy Chicken Leg, French Fries & Ketchup",
  },
];

interface BoneInChickenSectionProps {
  items?: ChickenItem[];
  title?: string;
  onSelectItem?: (item: ChickenItem, selectedItems: ChickenItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function BoneInChickenSection({
  items = DEFAULT_4_CHICKEN_ITEMS,
  title = "BONE IN CHICKEN",
  onSelectItem,
  selectedItemIds,
}: BoneInChickenSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: ChickenItem) => {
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

      {/* 4 Cards Container */}
      <div className="mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.slice(0, 4).map((item) => {
            const isSelected = activeIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`flex flex-col justify-between w-full bg-white rounded-2xl p-4 border transition-all duration-300 cursor-pointer ${isSelected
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
                      sizes=""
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
                  <h3 className="text-zinc-800 font-bold text-base sm:text-lg tracking-tight leading-snug line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-zinc-500 text-xs sm:text-sm leading-relaxed line-clamp-3 font-sans min-h-[44px]">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Action Area */}
                <div className="flex items-center w-full rounded-xl overflow-hidden border-2 border-[#B32B20]">
                  <div className="flex-1 bg-white text-[#B32B20] font-extrabold text-xs sm:text-sm py-2.5 px-2 text-center border-r-2 border-[#B32B20] select-none whitespace-nowrap">
                    {item.price}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(item);
                    }}
                    className={`flex-[1.4] py-2.5 px-2 font-extrabold text-xs sm:text-sm tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${isSelected
                      ? "bg-[#FE9A00] hover:bg-amber-600 text-gray-900"
                      : "bg-[#B32B20] hover:bg-[#962319] text-white"
                      }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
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
