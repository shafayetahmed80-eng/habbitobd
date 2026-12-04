"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

interface BlueprintHotspot {
  id: number;
  top: string;
  left: string;
  code: string;
  title: string;
  detail: string;
  metricLabel: string;
  metricPct: number;
}

const BLUEPRINTS: Record<
  "hoodie" | "acid-tee",
  {
    label: string;
    subtitle: string;
    cutoutUrl: string;
    productSlug: string;
    hotspots: BlueprintHotspot[];
  }
> = {
  hoodie: {
    label: "Winter contrast hoodie",
    subtitle: "Heavy brushed fleece · JACK industrial overlock",
    cutoutUrl: "/images/habbito/rack/rack-hoodie-contrast-charcoal.webp",
    productSlug: "contrast-stone-acid-wash-hoodie-charcoal",
    hotspots: [
      {
        id: 0,
        top: "18%",
        left: "50%",
        code: "Spec 01",
        title: "Double-lined structured hood",
        detail:
          "Two-ply heavy fleece hood finished with cream coverstitching so it holds its frame around the collar.",
        metricLabel: "Structure retention",
        metricPct: 98,
      },
      {
        id: 1,
        top: "33%",
        left: "26%",
        code: "Spec 02",
        title: "JACK contrast overlock seams",
        detail:
          "Stitched on multi-thread industrial JACK overlock machines for crisp contrast seam definition and durability.",
        metricLabel: "Seam tensile grade",
        metricPct: 96,
      },
      {
        id: 2,
        top: "52%",
        left: "56%",
        code: "Spec 03",
        title: "Enzyme stone-washed heavy fleece",
        detail:
          "Brushed interior retains warmth in winter while the cotton exterior carries an enzyme mineral charcoal wash.",
        metricLabel: "Thermal comfort",
        metricPct: 95,
      },
      {
        id: 3,
        top: "74%",
        left: "48%",
        code: "Spec 04",
        title: "Reinforced pocket and rib cuffs",
        detail:
          "Bar-tacked kangaroo pocket paired with dense elastane rib cuffs that keep their recovery across washes.",
        metricLabel: "Wash durability",
        metricPct: 97,
      },
    ],
  },
  "acid-tee": {
    label: "Stone acid-wash tee",
    subtitle: "Heavyweight combed cotton · Drop-shoulder",
    cutoutUrl: "/images/habbito/rack/rack-acid-black-orbit.webp",
    productSlug: "black-oversize-stone-acid-wash-tee-orbit",
    hotspots: [
      {
        id: 0,
        top: "21%",
        left: "50%",
        code: "Spec 01",
        title: "2.8cm high-density rib collar",
        detail:
          "Tightly knit Lycra crew neckline engineered to sit flat and hold shape without sagging after wash.",
        metricLabel: "Collar recovery",
        metricPct: 98,
      },
      {
        id: 1,
        top: "36%",
        left: "22%",
        code: "Spec 02",
        title: "Relaxed drop-shoulder block",
        detail:
          "Cut for easy drape across M, L, XL and XXL with room through the sleeves without stiff shoulders.",
        metricLabel: "Drape & airflow",
        metricPct: 96,
      },
      {
        id: 2,
        top: "46%",
        left: "51%",
        code: "Spec 03",
        title: "Heat-cured graphic screenprint",
        detail:
          "Soft-hand screen and puff pigments cured deep into combed cotton fibers to prevent cracking.",
        metricLabel: "Print longevity",
        metricPct: 95,
      },
      {
        id: 3,
        top: "76%",
        left: "54%",
        code: "Spec 04",
        title: "Pre-shrunk enzyme stone bath",
        detail:
          "Washed prior to packing for vintage charcoal variation and reliable sizing after home laundry.",
        metricLabel: "Size stability",
        metricPct: 99,
      },
    ],
  },
};

export function ExclusiveComboAndCraftSection({
  products,
}: {
  products: ProductDTO[];
}) {
  const { lang, formatPrice, addToCart } = useStore();

  const comboProducts = useMemo(() => {
    const tagged = products.filter(
      (p) =>
        p.categorySlug === "exclusive-combos" ||
        p.tags.includes("combo") ||
        p.collectionTag.toLowerCase().includes("combo")
    );
    return tagged.length > 0 ? tagged.slice(0, 2) : products.slice(0, 2);
  }, [products]);

  const [comboSizes, setComboSizes] = useState<Record<string, string>>({});
  const [blueprintMode, setBlueprintMode] = useState<"hoodie" | "acid-tee">(
    "hoodie"
  );
  const [activeSpotIdx, setActiveSpotIdx] = useState<number>(0);

  const bp = BLUEPRINTS[blueprintMode];
  const activeSpot = bp.hotspots[activeSpotIdx] ?? bp.hotspots[0];

  return (
    <section className="relative overflow-hidden border-t border-[#efe9de]/8 bg-[#161513] py-16 text-[#efe9de]">
      <div className="velora-container space-y-16">
        {/* PART A: COMBO SETS */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#c99a63]">Bundles</p>
              <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#efe9de] sm:text-3xl">
                Curated outfit combos
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-[#aaa398]">
                Two-piece and full-fit Habbito packs with direct bundle savings for nationwide delivery
              </p>
            </div>

            <Link
              href="/shop?category=exclusive-combos"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#efe9de]/14 bg-[#1c1a18] px-4 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:border-[#c99a63]/50"
            >
              <span>All combos</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {comboProducts.map((combo) => {
              const chosenSize =
                comboSizes[combo.id] ||
                (combo.sizes.includes("L") ? "L" : combo.sizes[0] || "L");
              const effPrice = combo.salePriceUsd ?? combo.priceUsd;
              const saved =
                combo.salePriceUsd !== null &&
                combo.salePriceUsd < combo.priceUsd
                  ? Number((combo.priceUsd - combo.salePriceUsd).toFixed(2))
                  : 0;

              return (
                <div
                  key={combo.id}
                  className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#efe9de]/10 bg-[#1c1a18] sm:grid-cols-12"
                >
                  <Link
                    href={`/product/${combo.slug}`}
                    className="relative min-h-[260px] overflow-hidden bg-[#12110f] sm:col-span-5"
                  >
                    <img
                      src={combo.primaryImage}
                      alt={combo.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#8a847a] tabular-nums">
                          {combo.sku}
                        </span>
                        {saved > 0 && (
                          <span className="font-mono text-xs text-[#c99a63] tabular-nums">
                            Save {formatPrice(saved)}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/product/${combo.slug}`}
                        className="mt-2 block text-lg font-medium leading-snug text-[#efe9de] transition-colors duration-150 hover:text-[#c99a63]"
                      >
                        {combo.name}
                      </Link>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#aaa398]">
                        {combo.shortDescription}
                      </p>

                      <div className="mt-4 flex items-baseline gap-2.5">
                        <span className="font-mono text-2xl font-medium text-[#efe9de] tabular-nums">
                          {formatPrice(effPrice)}
                        </span>
                        {saved > 0 && (
                          <span className="font-mono text-sm text-[#8a847a] line-through tabular-nums">
                            {formatPrice(combo.priceUsd)}
                          </span>
                        )}
                      </div>

                      {combo.sizes.length > 0 && (
                        <div className="mt-4">
                          <span className="mb-1.5 block text-xs text-[#aaa398]">
                            Bundle size ({chosenSize})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {combo.sizes.map((sz) => {
                              const active = sz === chosenSize;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    setComboSizes((prev) => ({
                                      ...prev,
                                      [combo.id]: sz,
                                    }))
                                  }
                                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                                    active
                                      ? "border-[#576335] bg-[#576335] text-[#efe9de]"
                                      : "border-[#efe9de]/12 bg-[#262421] text-[#efe9de] hover:border-[#efe9de]/30"
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-[#efe9de]/8 pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(combo, 1, {
                            size: chosenSize,
                            color: combo.colors[0]?.name,
                            openDrawer: true,
                          })
                        }
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#efe9de] px-4 text-xs font-medium text-[#161513] transition-colors duration-150 hover:bg-[#576335] hover:text-[#efe9de] cursor-pointer"
                      >
                        <span>Add bundle</span>
                        <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                      </button>
                      <Link
                        href={`/product/${combo.slug}`}
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#efe9de]/14 px-4 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#262421]"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART B: GARMENT CRAFT ANATOMY BLUEPRINT (Moment #2) */}
        <div className="rounded-2xl border border-[#efe9de]/10 bg-[#1c1a18] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#c99a63]">
                  Construction
                </p>
                <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#efe9de] sm:text-3xl">
                  Built from heavyweight fabric and industrial seams
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#aaa398]">
                  {lang === "bn"
                    ? "পোশাকের নম্বরগুলোতে ক্লিক করে কাপড় ও সেলাইয়ের বিস্তারিত দেখুন"
                    : "Select any numbered marker on the garment to inspect collar, stitching, and fabric construction"}
                </p>
              </div>

              {/* Nested 8px Switcher */}
              <div className="inline-flex rounded-lg border border-[#efe9de]/10 bg-[#12110f] p-1">
                {(["hoodie", "acid-tee"] as const).map((key) => {
                  const active = blueprintMode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setBlueprintMode(key);
                        setActiveSpotIdx(0);
                      }}
                      className={`h-8 rounded-[6px] px-3.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-[#576335] text-[#efe9de]"
                          : "text-[#aaa398] hover:text-[#efe9de]"
                      }`}
                    >
                      {BLUEPRINTS[key].label}
                    </button>
                  );
                })}
              </div>

              {/* Active Hotspot Readout Card */}
              <div
                key={`${blueprintMode}-${activeSpot.id}`}
                className="habbito-hud-card space-y-3 rounded-xl border border-[#efe9de]/10 bg-[#161513] p-5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[#c99a63] tabular-nums">
                    {activeSpot.code}
                  </span>
                  <span className="text-[#8a847a]">Studio inspection</span>
                </div>

                <h3 className="text-base font-medium text-[#efe9de]">
                  {activeSpot.title}
                </h3>

                <p className="text-xs leading-relaxed text-[#aaa398]">
                  {activeSpot.detail}
                </p>

                <div className="pt-1">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#aaa398]">
                      {activeSpot.metricLabel}
                    </span>
                    <span className="font-mono text-[#efe9de] tabular-nums">
                      {activeSpot.metricPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#262421]">
                    <div
                      className="h-full rounded-full bg-[#576335] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: `${activeSpot.metricPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {bp.hotspots.map((spot, i) => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveSpotIdx(i)}
                      className={`h-8 w-8 rounded-lg border font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        i === activeSpotIdx
                          ? "border-[#c99a63] bg-[#c99a63] text-[#161513]"
                          : "border-[#efe9de]/12 bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                      }`}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>

                <Link
                  href={`/product/${bp.productSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#c99a63] underline-offset-4 hover:underline"
                >
                  <span>Shop this piece</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </Link>
              </div>
            </div>

            {/* Right Interactive Garment Stage */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto flex min-h-[380px] max-w-[420px] flex-col items-center justify-center rounded-xl border border-[#efe9de]/10 bg-[#161513] p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-lg border border-dashed border-[#efe9de]/10"
                />

                <div className="relative flex w-full items-center justify-center">
                  <img
                    src={bp.cutoutUrl}
                    alt={bp.label}
                    draggable={false}
                    className="pointer-events-none relative z-10 h-[310px] w-auto object-contain"
                  />

                  {bp.hotspots.map((spot, i) => {
                    const active = i === activeSpotIdx;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onMouseEnter={() => setActiveSpotIdx(i)}
                        onClick={() => setActiveSpotIdx(i)}
                        aria-label={spot.title}
                        style={{ top: spot.top, left: spot.left }}
                        className={`absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          active
                            ? "border-[#efe9de] bg-[#c99a63] text-[#161513] ring-2 ring-[#c99a63]/40"
                            : "border-[#c99a63]/60 bg-[#161513] text-[#efe9de] hover:bg-[#576335]"
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>

                <span className="mt-3 text-center font-mono text-[11px] text-[#8a847a]">
                  {bp.subtitle}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
