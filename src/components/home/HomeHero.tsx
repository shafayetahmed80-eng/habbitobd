"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CategoryMenuList } from "@/components/Header";
import { StudioHangerHero } from "@/components/home/StudioHangerHero";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

interface SlideItem {
  id: string;
  subtitle: string;
  title: string;
  highlightWord: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
}

interface BannerItem {
  id: string;
  tag: string;
  title: string;
  ctaUrl: string;
  imageUrl: string;
}

export function HomeHero({
  categories,
  slides,
  banners,
  products = [],
}: {
  categories: CategoryDTO[];
  slides: SlideItem[];
  banners: BannerItem[];
  products?: ProductDTO[];
}) {
  const { settings } = useStore();
  const to = settings.themeOptions;
  const [activeIdx, setActiveIdx] = useState(0);
  const [catsExpanded, setCatsExpanded] = useState(!to.collapsingHomeCategories);

  useEffect(() => {
    setCatsExpanded(!to.collapsingHomeCategories);
  }, [to.collapsingHomeCategories]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeIdx] ?? slides[0];

  function renderHighlightedTitle(title: string, highlightWord: string) {
    if (!highlightWord || !title.includes(highlightWord)) return title;
    const parts = title.split(highlightWord);
    return (
      <>
        {parts[0]}
        <span className="text-[var(--primary-color)]">{highlightWord}</span>
        {parts.slice(1).join(highlightWord)}
      </>
    );
  }

  if ((to.heroMode || "hanger-rack") === "hanger-rack" && products.length > 0) {
    return <StudioHangerHero products={products} />;
  }

  return (
    <section className="pt-5 pb-8">
      <div className="velora-container">
        <div className="flex flex-col gap-5 xl:flex-row">
          {/* Left Docked Categories Menu on Desktop Home */}
          <aside className="hidden w-[225px] shrink-0 self-start rounded-b-md border border-t-0 border-[#e7e7e7] bg-white py-1.5 xl:-mt-5 xl:block">
            {to.collapsingHomeCategories && (
              <button
                type="button"
                onClick={() => setCatsExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#040404] hover:text-[var(--primary-color)]"
              >
                <span>{catsExpanded ? "Hide Categories" : "Browse Categories"}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    catsExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
            {catsExpanded && (
              <CategoryMenuList
                categories={categories.slice(0, to.headerCategoriesLimit || 10)}
              />
            )}
          </aside>

          {/* Main Slider + Right Stacked Promo Banners */}
          <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Main Hero Slider */}
            <div className="relative overflow-hidden rounded-md bg-[#f3efe9] lg:col-span-8">
              {currentSlide && (
                <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-[410px]">
                  <img
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    className="absolute inset-0 h-full w-full object-cover object-right"
                  />
                  <div className="relative z-10 flex h-full min-h-[300px] max-w-[78%] flex-col justify-center px-6 py-10 sm:max-w-[62%] sm:min-h-[380px] sm:px-12 lg:min-h-[410px]">
                    <span className="text-base font-medium text-[var(--primary-color)] sm:text-lg">
                      {currentSlide.subtitle}
                    </span>
                    <h1 className="mt-2 text-2xl font-bold leading-[1.15] text-[#040404] sm:text-4xl lg:text-[44px]">
                      {renderHighlightedTitle(
                        currentSlide.title,
                        currentSlide.highlightWord
                      )}
                    </h1>
                    <div className="mt-6">
                      <Link
                        href={currentSlide.ctaUrl}
                        className="inline-flex items-center gap-2.5 rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-[#040404] shadow-sm transition hover:bg-[var(--primary-color)] hover:text-white"
                      >
                        <span>{currentSlide.ctaText}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Slider Pagination Bars */}
              {slides.length > 1 && (
                <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1 rounded-full transition-all ${
                        idx === activeIdx
                          ? "w-7 bg-[var(--primary-color)]"
                          : "w-5 bg-[#040404]/15 hover:bg-[#040404]/35"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right 2 Stacked Promo Banners */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              {banners.map((banner) => (
                <Link
                  key={banner.id}
                  href={banner.ctaUrl}
                  className="group relative flex min-h-[190px] items-center overflow-hidden rounded-md bg-[#f5f2ed] p-6 transition hover:shadow-md"
                >
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="absolute inset-0 h-full w-full object-cover object-right transition duration-500 group-hover:scale-105"
                  />
                  <div className="relative z-10 max-w-[60%]">
                    <span className="text-xs font-semibold text-[var(--primary-color)]">
                      {banner.tag}
                    </span>
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug text-[#040404] transition group-hover:text-[var(--primary-color)]">
                      {banner.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
