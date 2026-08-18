"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface KidsMealItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_KIDS_MEALS: KidsMealItem[] = [
  {
    id: "kids-space-nuggets",
    title: "Captain Kids Meal with 4 Pcs Space Nuggets Meal",
    description:
      "Treat your little ones to a fun and delicious meal with the Captain Kids Meal, featuring soft, juicy chicken space nuggets, fries & a Pakola drink.",
    price: "PKR 550",
    image: "/kids-meal/custom-meal.jpg",
    alt: "Captain Kids Meal with 4 Pcs Space Nuggets Meal",
  },
  {
    id: "kids-1pc-chicken",
    title: "Captain Kids Meal with 1 Pc Chicken Meal",
    description:
      "A fun and tasty kids combo designed to satisfy little appetites! This meal features a delicious 1 piece crispy fried chicken, fries & drink.",
    price: "PKR 550",
    image: "/kids-meal/custom-meal.jpg",
    alt: "Captain Kids Meal with 1 Pc Chicken Meal",
  },
  {
    id: "kids-chicken-burger",
    title: "Captain Kids Meal with Chicken Burger Meal",
    description:
      "A tasty kids combo designed for little appetites! This meal features a juicy chicken burger, crispy golden fries & a Pakola drink.",
    price: "PKR 550",
    image: "/kids-meal/custom-meal.jpg",
    alt: "Captain Kids Meal with Chicken Burger Meal",
  },
  {
    id: "kids-4pcs-nuggets",
    title: "Captain Kids Meal with 4 Pcs Nuggets Meal",
    description:
      "A fun & tasty kids meal featuring 4 crispy chicken nuggets paired with golden fries and a refreshing Pakola drink.",
    price: "PKR 550",
    image: "/kids-meal/custom-meal.jpg",
    alt: "Captain Kids Meal with 4 Pcs Nuggets Meal",
  },
];

interface KidsMealSectionProps {
  items?: KidsMealItem[];
  title?: string;
  onSelectMeal?: (meal: KidsMealItem, selectedMeals: KidsMealItem[]) => void;
  selectedMealIds?: (string | number)[];
}

export default function KidsMealSection({
  items = DEFAULT_KIDS_MEALS,
  title = "KIDS MEAL",
  onSelectMeal,
  selectedMealIds,
}: KidsMealSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedMealIds !== undefined ? selectedMealIds : internalIds;

  const handleSelect = (meal: KidsMealItem) => {
    if (selectedMealIds === undefined) {
      setInternalIds((prev) =>
        prev.includes(meal.id) ? prev.filter((id) => id !== meal.id) : [...prev, meal.id]
      );
    }
    if (onSelectMeal) {
      onSelectMeal(meal, []);
    }
  };

  return (
    <section className="w-full bg-white overflow-hidden shadow-sm">
      {/* Dark Red / Brick-Red Category Header Bar */}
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
                  <h3 className="text-zinc-800 font-bold text-base sm:text-lg tracking-tight leading-snug line-clamp-2 min-h-[48px]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-zinc-500 text-xs sm:text-sm leading-relaxed line-clamp-3 font-sans min-h-[48px]">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Action Area */}
                <div className="flex items-center w-full rounded-xl overflow-hidden border-2 border-[#B32B20]">
                  <div className="flex-1 bg-white text-[#B32B20] font-extrabold text-xs sm:text-sm py-2.5 px-2 text-center border-r-2 border-[#B32B20] select-none">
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
