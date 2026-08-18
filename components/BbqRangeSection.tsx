"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface BbqItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_BBQ_ITEMS: BbqItem[] = [
  {
    id: "chicken-tikka-leg",
    title: "Chicken Tikka Leg",
    description:
      "Tender, succulent chicken leg quarter marinated in traditional spices and charcoal grilled to smoky perfection.",
    price: "PKR 490",
    image: "/bbq-range/1.jpg",
    alt: "Chicken Tikka Leg",
  },
  {
    id: "chicken-reshmi-boti",
    title: "Chicken Reshmi Boti",
    description:
      "Melt-in-your-mouth chicken reshmi boti skewers marinated in velvety cream, yogurt, and aromatic spices.",
    price: "PKR 590",
    image: "/bbq-range/2.jpg",
    alt: "Chicken Reshmi Boti",
  },
  {
    id: "chicken-seekh-kabab",
    title: "Chicken Seekh Kabab",
    description:
      "Juicy, spiced minced chicken seekh kababs grilled over hot charcoals, served with fresh mint chutney.",
    price: "PKR 450",
    image: "/bbq-range/3.jpg",
    alt: "Chicken Seekh Kabab",
  },
  {
    id: "roghni-naan",
    title: "Roghni Naan",
    description:
      "Soft, pillow-fluffy traditional flatbread brushed with rich butter and sprinkled with toasted sesame seeds.",
    price: "PKR 120",
    image: "/bbq-range/4.jpg",
    alt: "Roghni Naan",
  },
];

interface BbqRangeSectionProps {
  items?: BbqItem[];
  title?: string;
  onSelectItem?: (item: BbqItem, selectedItems: BbqItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function BbqRangeSection({
  items = DEFAULT_BBQ_ITEMS,
  title = "BBQ RANGE",
  onSelectItem,
  selectedItemIds,
}: BbqRangeSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: BbqItem) => {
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
