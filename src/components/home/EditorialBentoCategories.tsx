"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CategoryDTO } from "@/lib/types";

const FALLBACK_IMAGES: Record<string, string> = {
  "winter-hoodies": "/images/habbito/editorial/cat-hoodies.jpg",
  "acid-wash-tees": "/images/habbito/products/habitto-acid-wash-1.png",
  "oversized-tees": "/images/habbito/editorial/cat-oversized-tees.jpg",
  "sweatpants-trousers": "/images/habbito/editorial/cat-trousers.jpg",
  "shirts-polos": "/images/habbito/editorial/cat-cuban-shirts.jpg",
  "exclusive-combos": "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
};

const PILLAR_TAGLINES: Record<string, string> = {
  "winter-hoodies": "Contrast stitch and stone acid-wash heavy fleece",
  "acid-wash-tees": "Enzyme stone wash and raglan contrast piping",
  "oversized-tees": "260 GSM drop-shoulder fits in M, L, XL and XXL",
  "sweatpants-trousers": "Piphen terry baggy pants, tactical cargos and chinos",
  "shirts-polos": "Olive Cuban shirts, washed denim oxford and pique polos",
  "exclusive-combos": "Matched streetwear bundles with direct savings",
};

export function EditorialBentoCategories({
  categories,
}: {
  categories: CategoryDTO[];
}) {
  const featured = categories.filter((c) => c.isFeatured).slice(0, 6);
  if (featured.length === 0) return null;

  return (
    <section className="bg-[#faf8f4] py-16">
      <div className="velora-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#576335]">Collections</p>
            <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
              Garment categories
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1f1b16]/12 bg-white px-4 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
          >
            <span>Browse catalog</span>
            <ArrowUpRight className="h-4 w-4 stroke-[1.5] text-[#5e554a]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:auto-rows-[236px]">
          {featured.map((cat, index) => {
            let spanClass = "md:col-span-4";
            if (index === 0) spanClass = "md:col-span-5 md:row-span-2 min-h-[340px]";
            else if (index === 1) spanClass = "md:col-span-7 min-h-[236px]";
            else if (index === 2) spanClass = "md:col-span-3 min-h-[236px]";
            else if (index === 3) spanClass = "md:col-span-4 min-h-[236px]";
            else if (index === 4) spanClass = "md:col-span-6 min-h-[224px]";
            else if (index === 5) spanClass = "md:col-span-6 min-h-[224px]";

            const bgImg =
              cat.imageUrl ||
              FALLBACK_IMAGES[cat.slug] ||
              "/images/habbito/editorial/cat-oversized-tees.jpg";

            const subNames = (cat.children || [])
              .slice(0, 3)
              .map((s) => s.name)
              .join(" · ");

            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-[#161513] p-6 transition-colors duration-150 hover:border-[#576335] ${spanClass}`}
              >
                <img
                  src={bgImg}
                  alt={cat.name}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-80 transition-opacity duration-200 group-hover:opacity-90"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#12110f]/95 via-[#161513]/40 to-[#161513]/15"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#efe9de]/85 tabular-nums">
                    {cat.productCount} {cat.productCount === 1 ? "piece" : "pieces"}
                  </span>

                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#efe9de]/20 bg-[#161513]/75 text-[#efe9de] transition-colors duration-150 group-hover:border-[#c99a63] group-hover:bg-[#576335]">
                    <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                  </span>
                </div>

                <div className="relative z-10 mt-auto pt-8">
                  <h3
                    className={`font-medium tracking-[-0.01em] text-[#efe9de] ${
                      index === 0 || index === 1 ? "text-xl sm:text-2xl" : "text-lg"
                    }`}
                  >
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#d4cfc3]">
                    {PILLAR_TAGLINES[cat.slug] ||
                      cat.description ||
                      "Curated Habbito silhouettes in M, L, XL and XXL"}
                  </p>
                  {subNames && (
                    <p className="mt-2 truncate font-mono text-[11px] text-[#aaa398]">
                      {subNames}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
