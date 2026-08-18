"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface BreakfastItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_BREAKFAST_ITEMS: BreakfastItem[] = [
  {
    id: "chicken-muffin-single",
    title: "Chicken Muffin Single",
    description:
      "Start your morning with our Chicken Muffin Single – a savory, golden crispy chicken patty served inside a warm toasted muffin.",
    price: "PKR 390",
    image: "/breakfast/1.jpg",
    alt: "Chicken Muffin Single",
  },
  {
    id: "chicken-muffin-meal",
    title: "Chicken Muffin Meal",
    description:
      "Fuel your day with our complete Chicken Muffin Meal – featuring a savory chicken muffin sandwich, crispy hashbrown, and tea.",
    price: "PKR 550",
    image: "/breakfast/2.jpg",
    alt: "Chicken Muffin Meal",
  },
  {
    id: "chicken-egg-muffin-single",
    title: "Chicken & Egg Muffin Single",
    description:
      "A satisfying breakfast treat! Our Chicken & Egg Muffin Single features a delicious chicken patty, fluffy egg & melted cheese.",
    price: "PKR 450",
    image: "/breakfast/3.jpg",
    alt: "Chicken & Egg Muffin Single",
  },
  {
    id: "chicken-egg-muffin-meal",
    title: "Chicken & Egg Muffin Meal",
    description:
      "The ultimate morning power meal! Enjoy a hearty Chicken & Egg Muffin, golden hashbrown patty, and a hot beverage of your choice.",
    price: "PKR 650",
    image: "/breakfast/4.jpg",
    alt: "Chicken & Egg Muffin Meal",
  },
  {
    id: "egg-cheese-muffin-single",
    title: "Egg & Cheese Muffin Single",
    description:
      "Simple, classic, and comforting – a fluffy fried egg topped with a slice of rich melted cheddar cheese in a freshly toasted English muffin.",
    price: "PKR 290",
    image: "/breakfast/5.jpg",
    alt: "Egg & Cheese Muffin Single",
  },
];

interface BreakfastSectionProps {
  items?: BreakfastItem[];
  title?: string;
  onSelectItem?: (item: BreakfastItem, selectedItems: BreakfastItem[]) => void;
  selectedItemIds?: (string | number)[];
}

export default function BreakfastSection({
  items = DEFAULT_BREAKFAST_ITEMS,
  title = "BREAKFAST",
  onSelectItem,
  selectedItemIds,
}: BreakfastSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedItemIds !== undefined ? selectedItemIds : internalIds;

  const handleSelect = (item: BreakfastItem) => {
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
                <div className="relative w-full aspect-square bg-white rounded-xl overflow-hidden mb-2.5 p-2 flex items-center justify-center group">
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
