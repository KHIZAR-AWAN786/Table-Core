"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CategoryItem {
  id: string | number;
  name: string;
  image: string;
  alt?: string;
  badge?: string;
  itemCount?: number;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: "deals",
    name: "Deals",
    image: "/categories/deals.png",
    alt: "Deals - Fast Food Combos & Value Deals",
  },
  {
    id: "burgers",
    name: "Burgers",
    image: "/categories/burgers.png",
    alt: "Burgers - Crispy & Gourmet Burgers",
  },
  {
    id: "bone-in-chicken",
    name: "Bone-in Chicken",
    image: "/categories/bone-in-chicken.png",
    alt: "Bone-in Chicken - Golden Fried Chicken Bucket",
  },
  {
    id: "bbq-range",
    name: "B.B.Q Range",
    image: "/categories/bbq-range.png",
    alt: "B.B.Q Range - Grilled BBQ Chicken & Naan",
  },
  {
    id: "classics",
    name: "Classics",
    image: "/categories/classics.png",
    alt: "Classics - Chicken Nuggets & Finger Foods",
  },
  {
    id: "wraps",
    name: "Wraps",
    image: "/categories/wraps.png",
    alt: "Wraps - Crispy Chicken Rolls & Wraps",
  },
  {
    id: "breakfast",
    name: "Breakfast",
    image: "/categories/breakfast.png",
    alt: "Breakfast - Morning Sandwiches & Biscuits",
  },

];

interface ExploreMenuProps {
  categories?: CategoryItem[];
  title?: string;
  onSelectCategory?: (category: CategoryItem, selectedCategories: CategoryItem[]) => void;
  activeCategoryIds?: (string | number)[];
}

export default function ExploreMenu({
  categories = DEFAULT_CATEGORIES,
  title = "EXPLORE MENU",
  onSelectCategory,
  activeCategoryIds = [],
}: ExploreMenuProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [selectedIds, setSelectedIds] = useState<(string | number)[]>(activeCategoryIds);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    checkScroll();
    const scrollEl = scrollRef.current;
    if (scrollEl) {
      scrollEl.addEventListener("scroll", checkScroll);
      window.addEventListener("resize", checkScroll);
    }
    return () => {
      if (scrollEl) {
        scrollEl.removeEventListener("scroll", checkScroll);
      }
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -320 : 320;
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleCategoryClick = (cat: CategoryItem) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(cat.id);
      const next = exists ? prev.filter((id) => id !== cat.id) : [...prev, cat.id];
      if (onSelectCategory) {
        const allSelected = categories.filter((c) => next.includes(c.id));
        onSelectCategory(cat, allSelected);
      }
      return next;
    });
  };

  return (
    <section className="w-full bg-white overflow-hidden shadow-sm">
      {/* Top Banner Header Bar */}
      <div className="w-full bg-[#B32B20] py-3 px-4 text-center">
        <h2 className="text-white font-extrabold text-base sm:text-lg md:text-xl tracking-wider uppercase font-sans">
          {title}
        </h2>
      </div>

      {/* Categories Carousel Section */}
      <div className="relative mx-auto px-2 sm:px-6 py-6 sm:py-8 flex items-center">
        {/* Left Arrow Button */}
        <button
          onClick={() => handleScroll("left")}
          aria-label="Scroll left"
          className={`absolute left-1 sm:left-2 z-10 p-1.5 sm:p-2 text-zinc-800 hover:text-red-600 transition-all duration-200 focus:outline-none ${canScrollLeft ? "opacity-100 cursor-pointer" : "opacity-30 cursor-not-allowed"
            }`}
          disabled={!canScrollLeft}
        >
          <ChevronLeft className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3]" />
        </button>

        {/* Scrollable Cards Container */}
        <div
          ref={scrollRef}
          className="flex items-start sm:gap-6 overflow-x-auto scrollbar-none scroll-smooth px-8 sm:px-10 py-2 w-full"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none", gap: "70px" }}
        >
          {categories.map((cat) => {
            const isSelected = selectedIds.includes(cat.id);

            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className="flex flex-col items-center flex-shrink-0 cursor-pointer group select-none w-[125px] sm:w-[300px]"
              >
                {/* White Card Container */}
                <div
                  className={`w-full aspect-square bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 flex items-center justify-center border transition-all duration-300 transform group-hover:-translate-y-1.5 group-hover:shadow-lg ${isSelected
                    ? "border-[#FE9A00] shadow-md ring-2 ring-[#FE9A00]/40 scale-[1.02]"
                    : "border-gray-200/90 shadow-sm group-hover:border-[#FE9A00]"
                    }`}
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <Image
                      src={cat.image}
                      alt={cat.alt || cat.name}
                      fill
                      sizes="(max-width: 640px) 120px, 150px"
                      className="object-contain transform transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </div>

                {/* Category Title Below Card */}
                <h3
                  className={`mt-3 text-center text-xs sm:text-sm md:text-base font-extrabold tracking-tight leading-tight px-1 transition-colors duration-200 ${isSelected ? "text-[#FE9A00]" : "text-zinc-800 group-hover:text-[#FE9A00]"
                    }`}
                >
                  {cat.name}
                </h3>
              </div>
            );
          })}
        </div>

        {/* Right Arrow Button */}
        <button
          onClick={() => handleScroll("right")}
          aria-label="Scroll right"
          className={`absolute right-1 sm:right-2 z-10 p-1.5 sm:p-2 text-zinc-800 hover:text-red-600 transition-all duration-200 focus:outline-none ${canScrollRight ? "opacity-100 cursor-pointer" : "opacity-30 cursor-not-allowed"
            }`}
          disabled={!canScrollRight}
        >
          <ChevronRight className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3]" />
        </button>
      </div>
    </section>
  );
}
