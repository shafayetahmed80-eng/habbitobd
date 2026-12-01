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
  "winter-hoodies": "Contrast Stitch & Stone Acid-Wash Heavy Fleece",
  "acid-wash-tees": "Artisanal Enzyme Wash & Raglan Contrast Piping",
  "oversized-tees": "High-Density Boxy Fits for Men & Unisex Styling",
  "sweatpants-trousers": "Piphen Imported Terry Baggy Pants, Cargos & Chinos",
  "shirts-polos": "Signature Olive Cuban Shirts, Washed Denim & Polos",
  "exclusive-combos": "100/100 Rated Value Streetwear Bundles",
};

export function EditorialBentoCategories({
  categories,
}: {
  categories: CategoryDTO[];
}) {
  const featured = categories.filter((c) => c.isFeatured).slice(0, 6);
  if (featured.length === 0) return null;

  return (
    <section className="py-14 bg-[#faf8f4]">
      <div className="velora-container">
        {/* Section Editorial Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
              <span className="h-px w-6 bg-[#c99a63]" />
              <span>01 // ARCHITECTURAL COLLECTIONS</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
              STYLE • COMFORT •{" "}
              <span className="font-light italic text-[#576335]">ELEGANCE</span>
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d8d1c3] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#181a15] transition hover:border-[#576335] hover:bg-[#576335] hover:text-[#e6dfd3]"
          >
            <span>Browse Full Catalog</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Asymmetric 12-Column Luxury Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:auto-rows-[235px]">
          {featured.map((cat, index) => {
            // Bento span choreography for 6 pillars:
            // 0 (Winter): col-span-5 row-span-2 (tall flagship card)
            // 1 (Acid Wash): col-span-7 row-span-1 (wide studio card)
            // 2 (Oversized) & 3 (Sweatpants): col-span-3 & col-span-4 row-span-1
            // 4 (Shirts) & 5 (Combos): col-span-6 & col-span-6 row-span-1
            let spanClass = "md:col-span-4";
            if (index === 0) spanClass = "md:col-span-5 md:row-span-2 min-h-[340px]";
            else if (index === 1) spanClass = "md:col-span-7 min-h-[235px]";
            else if (index === 2) spanClass = "md:col-span-3 min-h-[235px]";
            else if (index === 3) spanClass = "md:col-span-4 min-h-[235px]";
            else if (index === 4) spanClass = "md:col-span-6 min-h-[225px]";
            else if (index === 5) spanClass = "md:col-span-6 min-h-[225px]";

            const bgImg =
              cat.imageUrl ||
              FALLBACK_IMAGES[cat.slug] ||
              "/images/habbito/editorial/cat-oversized-tees.jpg";

            const subChips = (cat.children || []).slice(0, 3);

            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className={`group relative overflow-hidden rounded-2xl border border-[#e3ddd0] bg-[#181a15] p-6 flex flex-col justify-between transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_45px_rgba(24,26,21,0.16)] ${spanClass}`}
              >
                {/* Background Image with Parallax Scale */}
                <img
                  src={bgImg}
                  alt={cat.name}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-80 transition-transform duration-700 ease-out group-hover:scale-108"
                />

                {/* Editorial Dark-to-Olive Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#12140f]/92 via-[#181a15]/45 to-[#181a15]/15 transition-opacity duration-500 group-hover:from-[#12140f]/96"
                />

                {/* Top Row: Count Pill + Animated Arrow */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#c99a63]/55 bg-[#181a15]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e6dfd3] backdrop-blur-md">
                    {cat.productCount} {cat.productCount === 1 ? "Piece" : "Pieces"}
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:rotate-12 group-hover:border-[#c99a63] group-hover:bg-[#576335] group-hover:text-[#e6dfd3]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                {/* Bottom Row: Category Title, Tagline & Subcategory Chips */}
                <div className="relative z-10 mt-auto pt-8">
                  <h3
                    className={`font-extrabold tracking-tight text-[#f7f4ec] transition group-hover:text-[#e6dfd3] ${
                      index === 0 || index === 1
                        ? "text-xl sm:text-2xl"
                        : "text-lg sm:text-xl"
                    }`}
                  >
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#d4cfc3]">
                    {PILLAR_TAGLINES[cat.slug] ||
                      cat.description ||
                      "Curated Habbito streetwear silhouettes in M, L, XL & XXL"}
                  </p>

                  {subChips.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {subChips.map((sub) => (
                        <span
                          key={sub.id}
                          className="rounded-md border border-white/15 bg-black/35 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#e6dfd3] backdrop-blur-xs"
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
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
