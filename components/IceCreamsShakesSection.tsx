"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface IceCreamItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_ICE_CREAMS: IceCreamItem[] = [
  {
    id: "plain-cone",
    title: "Plain Cone",
    description:
      "Enjoy a classic sweet treat with our Plain Cone – smooth, creamy vanilla soft serve served in a crispy golden waffle cone.",
    price: "PKR 120",
    image: "/ice-creams/1.jpg",
    alt: "Plain Cone - Vanilla Soft Serve",
  },
  {
    id: "chocolate-cone",
    title: "Chocolate Cone",
    description:
      "Indulge your chocolate cravings with our Chocolate Cone – creamy soft-serve ice cream infused with rich cocoa flavor.",
    price: "PKR 150",
    image: "/ice-creams/2.jpg",
    alt: "Chocolate Cone - Rich Chocolate Soft Serve",
  },
  {
    id: "sundae-strawberry",
    title: "Sundae Strawberry",
    description:
      "Treat yourself to a fruit-filled indulgence with Sundae Strawberry – creamy vanilla ice cream drizzled with sweet strawberry sauce.",
    price: "PKR 250",
    image: "/ice-creams/3.jpg",
    alt: "Sundae Strawberry",
  },
  {
    id: "sundae-chocolate",
    title: "Sundae Chocolate",
    description:
      "Satisfy your sweet tooth with Sundae Chocolate – rich vanilla soft-serve ice cream topped with warm, velvet chocolate fudge sauce.",
    price: "PKR 250",
    image: "/ice-creams/4.jpg",
    alt: "Sundae Chocolate",
  },
  {
    id: "shakes-strawberry",
    title: "Shakes Strawberry",
    description:
      "Cool down with a refreshing glass of Shakes Strawberry – a thick, creamy blend of fresh strawberries and milk topped with cream.",
    price: "PKR 350",
    image: "/ice-creams/5.jpg",
    alt: "Shakes Strawberry",
  },
];

interface IceCreamsShakesSectionProps {
  items?: IceCreamItem[];
  title?: string;
  onSelectItem?: (item: IceCreamItem, selectedItems: IceCreamItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function IceCreamsShakesSection({
  items = DEFAULT_ICE_CREAMS,
  title = "ICE CREAMS & SHAKES",
  onSelectItem,
  selectedItemIds,
}: IceCreamsShakesSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: IceCreamItem) => {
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
