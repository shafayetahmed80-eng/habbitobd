"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { ProductDTO } from "@/lib/types";

export function TrendingCarouselSection({
  products,
}: {
  products: ProductDTO[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const carouselItems = products
    .filter((p) => p.isTrending || p.isHot)
    .slice(0, 10);

  if (carouselItems.length === 0) return null;

  function scrollByCards(dir: -1 | 1) {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: dir * 320,
      behavior: "smooth",
    });
  }

  return (
    <section className="border-t border-[#ece7dc] bg-[#faf8f4] py-12">
      <div className="velora-container">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
              <Flame className="h-3.5 w-3.5 text-[#c99a63]" />
              <span>TRENDING ROTATION</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
              HOT &amp;{" "}
              <span className="font-light italic text-[#576335]">
                MOST REQUESTED
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous trending products"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d2c4] bg-white text-[#181a15] transition hover:border-[#576335] hover:bg-[#576335] hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next trending products"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d2c4] bg-white text-[#181a15] transition hover:border-[#576335] hover:bg-[#576335] hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              href="/shop?filter=trending"
              className="ml-1 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#576335] hover:underline"
            >
              <span>See All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 scroll-smooth"
        >
          {carouselItems.map((product) => (
            <div
              key={product.id}
              className="w-[235px] shrink-0 snap-start sm:w-[260px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
