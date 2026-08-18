"use client";

import React from "react";
import HeroCarousel, { HeroSlide } from "@/components/HeroCarousel";
import ExploreMenu from "@/components/ExploreMenu";
import DealsSection from "@/components/DealsSection";
import BurgersSection from "@/components/BurgersSection";
import BoneInChickenSection from "@/components/BoneInChickenSection";
import KidsMealSection from "@/components/KidsMealSection";
import LoadedFriesSection from "@/components/LoadedFriesSection";
import IceCreamsShakesSection from "@/components/IceCreamsShakesSection";
import BreakfastSection from "@/components/BreakfastSection";
import ClassicSection from "@/components/ClassicSection";
import BbqRangeSection from "@/components/BbqRangeSection";
import HotBeveragesSection from "@/components/HotBeveragesSection";
import ColdBeverageSection from "@/components/ColdBeverageSection";
import SelectedCartBar from "@/components/SelectedCartBar";
import { useCart } from "@/context/CartContext";

const customSlides: HeroSlide[] = [
  {
    id: 1,
    imageUrl: "/banners/custom-first.jpg",
    alt: "Special Offer - Get 30% Off on Burgers & Fried Chicken",

  },
  {
    id: 2,
    imageUrl: "/banners/custom-second.jpg",
    alt: "Best Fast Food Deals - Up to 50% Off",

  },
  {
    id: 3,
    imageUrl: "/banners/custom-third.jpg",
    alt: "The Best Fast Food - Burgers, Fries & Beverages",

  },
];

function parsePrice(priceStr?: string): number {
  if (!priceStr) return 650;
  const digits = priceStr.replace(/[^0-9]/g, "");
  return parseInt(digits, 10) || 650;
}

export default function HomePage() {
  const { cartItems, toggleItem } = useCart();
  const selectedIds = cartItems.map((i) => i.id);

  const handleToggleProduct = (product: {
    id: string | number;
    title: string;
    price: string;
    image: string;
  }) => {
    toggleItem({
      id: product.id,
      title: product.title,
      price: product.price,
      numericPrice: parsePrice(product.price),
      image: product.image,
      quantity: 1,
    });
  };

  return (
    <main
      className={`min-h-screen bg-white text-zinc-100 font-sans ${cartItems.length > 0 ? "pb-28" : "pb-12"
        }`}
      style={{ padding: 0 }}
    >
      {/* Hero Carousel Section */}
      <section className="w-full">
        <HeroCarousel slides={customSlides} autoPlayInterval={5000} />
      </section>

      {/* Explore Menu Section */}
      <ExploreMenu />

      {/* Deals Section */}
      <DealsSection
        selectedDealIds={selectedIds}
        onSelectDeal={(deal) =>
          handleToggleProduct({
            id: deal.id,
            title: deal.title,
            price: deal.price || "PKR 650",
            image: deal.image,
          })
        }
      />

      {/* Burgers Section */}
      <BurgersSection
        selectedBurgerIds={selectedIds}
        onSelectBurger={(burger) =>
          handleToggleProduct({
            id: burger.id,
            title: burger.title,
            price: burger.price,
            image: burger.image,
          })
        }
      />

      {/* Bone In Chicken Section */}
      <BoneInChickenSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Kids Meal Section */}
      <KidsMealSection
        selectedMealIds={selectedIds}
        onSelectMeal={(meal) =>
          handleToggleProduct({
            id: meal.id,
            title: meal.title,
            price: meal.price,
            image: meal.image,
          })
        }
      />

      {/* Loaded Fries Section */}
      <LoadedFriesSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Ice Creams & Shakes Section */}
      <IceCreamsShakesSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Breakfast Section */}
      <BreakfastSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Classic Section */}
      <ClassicSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* BBQ Range Section */}
      <BbqRangeSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Hot Beverages Section */}
      <HotBeveragesSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Cold Beverage Section */}
      <ColdBeverageSection
        selectedItemIds={selectedIds}
        onSelectItem={(item) =>
          handleToggleProduct({
            id: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
          })
        }
      />

      {/* Sticky Bottom Selected Products & Calculated Total Cart Bar */}
      <SelectedCartBar />
    </main>
  );
}
