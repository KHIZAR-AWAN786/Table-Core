"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

export interface DealItem {
  id: string | number;
  title: string;
  description: string;
  price?: string;
  image: string;
  alt?: string;
  badge?: string;
}

const DEFAULT_DEALS: DealItem[] = [
  {
    id: "azadi-01",
    title: "Azadi Deal 01",
    price: "PKR 650",
    description: "1 Hot Shot Burger, 1 Pc Fried Chicken, 1 TableCore 500ml Drink",
    image: "/deals/azadi-01.png",
    alt: "Azadi Deal 01 - Burger, Fried Chicken & Drink",
  },
  {
    id: "azadi-02",
    title: "Azadi Deal 02",
    price: "PKR 790",
    description: "2 Reshmi Chicken Wrap, 2 TableCore 500ml Drinks",
    image: "/deals/azadi-02.png",
    alt: "Azadi Deal 02 - 2 Chicken Wraps & 2 Drinks",
  },
  {
    id: "snack-box",
    title: "Snack Box Deal",
    price: "PKR 1,199",
    description:
      "Indulge in our Snack Box Deal, packed with six crispy chicken nuggets, five juicy chicken wings, five tenders, fries, sauces & 1 Ltr drink",
    image: "/deals/snack-box.png",
    alt: "Snack Box Deal - Nuggets, Wings, Tenders & Drink",
  },
  {
    id: "summer-deal",
    title: "Summer Deal",
    price: "PKR 890",
    description:
      "Summer Deal featuring a juicy chicken burger, six crispy chicken nuggets, and a refreshing TableCore drink",
    image: "/deals/summer.png",
    alt: "Summer Deal - Chicken Burger, Nuggets & Drink",
  },
  {
    id: "family-summer",
    title: "Family Summer Deal",
    price: "PKR 1,490",
    description:
      "Bring the family together with 4 delicious burgers, 4 pcs fried chicken, 4 regular fries & 1 Ltr TableCore drink",
    image: "/deals/family-summer.png",
    alt: "Family Summer Deal - Burgers, Chicken, Fries & Drink",
  },
];

interface DealsSectionProps {
  deals?: DealItem[];
  title?: string;
  onSelectDeal?: (deal: DealItem, selectedDeals: DealItem[]) => void;
  selectedDealIds?: (string | number)[];
}

export default function DealsSection({
  deals = DEFAULT_DEALS,
  title = "DEALS",
  onSelectDeal,
  selectedDealIds,
}: DealsSectionProps) {
  const [internalIds, setInternalIds] = useState<(string | number)[]>([]);
  const activeIds = selectedDealIds !== undefined ? selectedDealIds : internalIds;

  const handleSelect = (deal: DealItem) => {
    if (selectedDealIds === undefined) {
      setInternalIds((prev) =>
        prev.includes(deal.id) ? prev.filter((id) => id !== deal.id) : [...prev, deal.id]
      );
    }
    if (onSelectDeal) {
      onSelectDeal(deal, []);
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
          {deals.slice(0, 5).map((deal) => {
            const isSelected = activeIds.includes(deal.id);

            return (
              <div
                key={deal.id}
                onClick={() => handleSelect(deal)}
                className={`flex flex-col justify-between w-full bg-white rounded-2xl p-3.5 border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "border-[#FE9A00] ring-4 ring-[#FE9A00]/40 shadow-xl scale-[1.01]"
                    : "border-gray-200 shadow-sm hover:border-[#FE9A00] hover:shadow-md"
                }`}
              >
                {/* Top Banner Image Container */}
                <div className="relative w-full aspect-square bg-gray-100 rounded-xl overflow-hidden mb-3 group">
                  <Image
                    src={deal.image}
                    alt={deal.alt || deal.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover object-center transform transition-transform duration-500 group-hover:scale-105"
                  />

                  {deal.badge && (
                    <span className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold uppercase bg-red-600 text-yellow-300 rounded-md shadow-md">
                      {deal.badge}
                    </span>
                  )}
                </div>

                {/* Middle Info */}
                <div className="flex-1 flex flex-col mb-4">
                  <h3 className="text-zinc-800 font-bold text-sm sm:text-base tracking-tight leading-snug line-clamp-1">
                    {deal.title}
                  </h3>
                  <p className="mt-1 text-zinc-500 text-xs leading-relaxed line-clamp-3 font-sans">
                    {deal.description}
                  </p>
                </div>

                {/* Bottom Action Area */}
                <div className="flex items-center w-full rounded-xl overflow-hidden border-2 border-[#B32B20]">
                  <div className="flex-1 bg-white text-[#B32B20] font-extrabold text-[11px] sm:text-xs py-2 px-1.5 text-center border-r-2 border-[#B32B20] select-none whitespace-nowrap">
                    {deal.price || "PKR 650"}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(deal);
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
