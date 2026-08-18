"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface HeroSlide {
  id: number | string;
  imageUrl: string;
  alt: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  ctaText?: string;
  ctaLink?: string;
}

interface HeroCarouselProps {
  slides?: HeroSlide[];
  autoPlayInterval?: number; // in milliseconds (default: 5000ms)
  showControls?: boolean;
  showIndicators?: boolean;
  showCounterBadge?: boolean;
}

// Default 3 slides with generated restaurant banner images
const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 1,
    imageUrl: "/banners/custom-first.jpg",
    alt: "Special Offer Banner - Get 30% Off on Burgers & Fried Chicken",

  },
  {
    id: 2,
    imageUrl: "/banners/custom-second.jpg",
    alt: "Best Fast Food Deals Banner - Up to 50% Off",

  },
  {
    id: 3,
    imageUrl: "/banners/custom-third.jpg",
    alt: "The Best Fast Food Banner - Burgers, Fries & Beverages",

  },
];

export default function HeroCarousel({
  slides = DEFAULT_SLIDES,
  autoPlayInterval = 5000,
  showControls = true,
  showIndicators = true,
  showCounterBadge = true,
}: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? slides.length - 1 : prevIndex - 1
    );
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Handle Autoplay
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    timerRef.current = setInterval(() => {
      nextSlide();
    }, autoPlayInterval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, autoPlayInterval, nextSlide, slides.length]);

  // Touch handlers for mobile swipe functionality
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const isSwipeLeft = distance > 50;
    const isSwipeRight = distance < -50;

    if (isSwipeLeft) {
      nextSlide();
    } else if (isSwipeRight) {
      prevSlide();
    }

    setTouchStartX(null);
    setTouchEndX(null);
  };

  // Keyboard navigation accessibility
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      prevSlide();
    } else if (e.key === "ArrowRight") {
      nextSlide();
    }
  };

  if (!slides || slides.length === 0) return null;

  return (
    <section
      className="relative w-full mx-auto px-2 sm:px-4 py-2 sm:py-4 select-none focus:outline-none"
      aria-label="Hero Carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Carousel Main Container */}
      <div
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl w-full aspect-[1920/720] group"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id || idx}
              className="relative w-full min-w-full h-full flex-shrink-0 overflow-hidden"
            >
              {/* Slide Image */}
              <Image
                src={slide.imageUrl}
                alt={slide.alt || slide.title || `Slide ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                className="object-cover object-center w-full h-full"
              />

              {/* Text Overlay Option (renders nicely over image if text is provided) */}
              {(slide.title || slide.subtitle) && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 sm:p-10 md:p-14 text-white opacity-95 transition-opacity duration-300 pointer-events-none">
                  <div className="max-w-xl pointer-events-auto">
                    {slide.badge && (
                      <span className="inline-block px-3 py-1 mb-2 text-xs font-bold uppercase tracking-wider bg-red-600 text-yellow-300 rounded-full shadow-lg">
                        {slide.badge}
                      </span>
                    )}
                    {slide.title && (
                      <h2 className="text-xl sm:text-3xl md:text-5xl font-extrabold tracking-tight drop-shadow-md text-white">
                        {slide.title}
                      </h2>
                    )}
                    {slide.subtitle && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-base md:text-lg text-gray-200 line-clamp-2 drop-shadow">
                        {slide.subtitle}
                      </p>
                    )}
                    {slide.ctaText && (
                      <a
                        href={slide.ctaLink || "#"}
                        className="inline-block mt-3 sm:mt-5 px-5 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-bold tracking-wide uppercase bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 rounded-full shadow-xl hover:from-yellow-300 hover:to-amber-400 hover:scale-105 transition-all duration-200"
                      >
                        {slide.ctaText}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Previous & Next Navigation Buttons */}
        {showControls && slides.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center border border-white/20 shadow-xl opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next Slide"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center border border-white/20 shadow-xl opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
          </>
        )}

        {/* Autoplay Pause / Play Control */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
          title={isPaused ? "Resume slideshow" : "Pause slideshow"}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/40 hover:bg-black/75 backdrop-blur-md text-white/80 hover:text-white flex items-center justify-center border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
        </button>

        {/* Progress Bar */}
        {!isPaused && slides.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              key={currentIndex}
              className="h-full bg-red-500 transition-all ease-linear"
              style={{
                width: "100%",
                animation: `carouselProgress ${autoPlayInterval}ms linear`,
              }}
            />
          </div>
        )}
      </div>

      {/* Pagination Controls & Slide Counter (Below Main Container) */}
      <div className="mt-3 flex items-center justify-between px-2">
        {/* Pagination Dots (Centered) */}
        {showIndicators && slides.length > 1 && (
          <div className="flex-1 flex justify-center items-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`transition-all duration-300 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 ${currentIndex === index
                  ? "w-8 h-3 bg-red-600 shadow-md scale-105"
                  : "w-3 h-3 bg-zinc-400 dark:bg-zinc-700 hover:bg-zinc-500 dark:hover:bg-zinc-500"
                  }`}
              />
            ))}
          </div>
        )}


      </div>
    </section>
  );
}
