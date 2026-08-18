"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface BurgerItem {
  id: string | number;
  title: string;
  description: string;
  price: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_BURGERS: BurgerItem[] = [
  {
    id: "royal-burger",
    title: "Royal Burger",
    price: "PKR 850",
    description:
      "Experience the Royal Burger at TableCore, where premium quality meets mouthwatering flavor in every single bite.",
    image: "/burgers/royal.png",
    alt: "Royal Burger - Premium Long Sub Chicken Burger",
  },
  {
    id: "green-chilli-burger",
    title: "Green Chilli Burger",
    price: "PKR 790",
    description:
      "Spice lovers, rejoice! The Green Chilli Burger is here to satisfy your cravings with a perfect blend of heat and savory flavor.",
    image: "/burgers/green-chilli.png",
    alt: "Green Chilli Burger - Spicy Mayo Chicken Burger",
  },
  {
    id: "fish-burger",
    title: "Fish Burger",
    price: "PKR 500",
    description:
      "Satisfy your cravings with the TableCore Fish Burger, a delightful golden seafood treat that's perfect for any meal.",
    image: "/burgers/fish.png",
    alt: "Fish Burger - Crispy Fish Fillet & Tartar Sauce",
  },
  {
    id: "signature-chicken-burger",
    title: "Signature Chicken Burger",
    price: "PKR 850",
    description:
      "Indulge in the perfect blend of crispy, tender chicken and savory signature flavors with our Signature Chicken Burger.",
    image: "/burgers/signature.png",
    alt: "Signature Chicken Burger - Double Crispy Chicken & Cheese",
  },
  {
    id: "signature-mayo-chicken-burger",
    title: "Signature Mayo Chicken Burger",
    price: "PKR 790",
    description:
      "Savor the unbeatable combination of crispy, tender chicken fillet and rich creamy mayo with our Signature Mayo Burger.",
    image: "/burgers/signature-mayo.png",
    alt: "Signature Mayo Chicken Burger - Crispy Fillet & Mayo",
  },
];

interface BurgersSectionProps {
  burgers?: BurgerItem[];
  title?: string;
  onSelectBurger?: (burger: BurgerItem, selectedBurgers: BurgerItem[]) => void;
  selectedBurgerIds?: (string | number)[];
}

export default function BurgersSection({
  burgers = DEFAULT_BURGERS,
  title = "BURGERS",
  onSelectBurger,
  selectedBurgerIds,
}: BurgersSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedBurgerIds !== undefined ? selectedBurgerIds : internalIds;

  const handleSelect = (burger: BurgerItem) => {
    if (selectedBurgerIds === undefined) {
      setInternalIds((prev) =>
        prev.includes(burger.id) ? prev.filter((id) => id !== burger.id) : [...prev, burger.id]
      );
    }
    if (onSelectBurger) {
      onSelectBurger(burger, []);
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
          {burgers.slice(0, 5).map((burger) => {
            const isSelected = activeIds.includes(burger.id);

            return (
              <div
                key={burger.id}
                onClick={() => handleSelect(burger)}
                className={`flex flex-col justify-between w-full bg-white rounded-2xl p-3.5 border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "border-[#FE9A00] ring-4 ring-[#FE9A00]/40 shadow-xl scale-[1.01]"
                    : "border-gray-200 shadow-sm hover:border-[#FE9A00] hover:shadow-md"
                }`}
              >
                {/* Burger Image Container */}
                <div className="relative w-full aspect-square bg-white rounded-xl overflow-hidden mb-3 p-2 flex items-center justify-center group">
                  <div className="relative w-full h-full">
                    <Image
                      src={burger.image}
                      alt={burger.alt || burger.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-contain object-center transform transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {burger.badge && (
                    <span className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold uppercase bg-red-600 text-yellow-300 rounded-md shadow-md">
                      {burger.badge}
                    </span>
                  )}
                </div>

                {/* Middle Info */}
                <div className="flex-1 flex flex-col mb-4">
                  <h3 className="text-zinc-800 font-bold text-sm sm:text-base tracking-tight leading-snug line-clamp-1">
                    {burger.title}
                  </h3>
                  <p className="mt-1 text-zinc-500 text-xs leading-relaxed line-clamp-3 font-sans">
                    {burger.description}
                  </p>
                </div>

                {/* Bottom Action Area */}
                <div className="flex items-center w-full rounded-xl overflow-hidden border-2 border-[#B32B20]">
                  <div className="flex-1 bg-white text-[#B32B20] font-extrabold text-[11px] sm:text-xs py-2 px-1.5 text-center border-r-2 border-[#B32B20] select-none whitespace-nowrap">
                    {burger.price}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(burger);
                    }}
                    className={`flex-[1.1] py-2 px-1.5 font-extrabold text-[11px] sm:text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                      isSelected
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
