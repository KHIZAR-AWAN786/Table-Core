"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface ColdBeverageItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_COLD_BEVERAGES: ColdBeverageItem[] = [
  {
    id: "tablecore-cola",
    title: "TableCore Cola 500ml",
    description:
      "Quench your thirst with chilled TableCore Cola 500ml – crisp, carbonated cola refreshment.",
    price: "PKR 140",
    image: "/cold-beverages/1-custom.jpg",
    alt: "TableCore Cola 500ml",
  },
  {
    id: "tablecore-laman",
    title: "TableCore Laman 500ml",
    description:
      "Zesty citrus refreshment! TableCore Laman 500ml delivers a burst of lemon-lime flavor.",
    price: "PKR 140",
    image: "/cold-beverages/2-custom.jpg",
    alt: "TableCore Laman 500ml",
  },
  {
    id: "tablecore-manta",
    title: "TableCore Manta 500ml",
    description:
      "Fruity and bubbly! TableCore Manta 500ml features vibrant orange soda flavor served ice cold.",
    price: "PKR 140",
    image: "/cold-beverages/3-custom.jpg",
    alt: "TableCore Manta 500ml",
  },
  {
    id: "tablecore-mineral-water",
    title: "TableCore Mineral Water 500ml",
    description:
      "Stay hydrated with pure, crisp TableCore Mineral Water 500ml – clean bottled drinking water.",
    price: "PKR 90",
    image: "/cold-beverages/4-custom.jpg",
    alt: "TableCore Mineral Water 500ml",
  },
];

interface ColdBeverageSectionProps {
  items?: ColdBeverageItem[];
  title?: string;
  onSelectItem?: (item: ColdBeverageItem, selectedItems: ColdBeverageItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function ColdBeverageSection({
  items = DEFAULT_COLD_BEVERAGES,
  title = "COLD BEVERAGES",
  onSelectItem,
  selectedItemIds,
}: ColdBeverageSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: ColdBeverageItem) => {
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
    <section className="w-full bg-white overflow-hidden shadow-sm mb-[90px]">
      {/* Red Banner Header */}
      <div className="w-full bg-[#B32B20] py-3 px-4 text-center">
        <h2 className="text-white font-extrabold text-base sm:text-lg md:text-xl tracking-wider uppercase font-sans">
          {title}
        </h2>
      </div>

      {/* 4 Cards Responsive Grid Container */}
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
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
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
                    className={`flex-[1.4] py-2.5 px-2 font-extrabold text-xs sm:text-sm tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${isSelected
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
