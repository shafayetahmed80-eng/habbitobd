"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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
    <section className="border-t border-[#1f1b16]/8 bg-[#faf8f4] py-16">
      <div className="velora-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#576335]">Trending</p>
            <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
              Most requested pieces
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous trending products"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1f1b16]/12 bg-white text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next trending products"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1f1b16]/12 bg-white text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 stroke-[1.5]" />
            </button>
            <Link
              href="/shop?filter=trending"
              className="ml-2 inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#576335] hover:underline"
            >
              <span>See all</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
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
              className="w-[236px] shrink-0 snap-start sm:w-[260px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
