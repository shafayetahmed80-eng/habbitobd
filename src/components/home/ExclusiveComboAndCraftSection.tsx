"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Layers, Sparkles } from "lucide-react";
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
    label: "Winter Contrast Hoodie",
    subtitle: "Heavy Brushed Fleece · JACK Industrial Overlock",
    cutoutUrl: "/images/habbito/rack/rack-hoodie-contrast-charcoal.webp",
    productSlug: "contrast-stone-acid-wash-hoodie-charcoal",
    hotspots: [
      {
        id: 0,
        top: "18%",
        left: "50%",
        code: "SPEC // 01",
        title: "Double-Lined Architectural Hood",
        detail:
          "Two-ply structured fleece hood with contrast cream coverstitching—holds its upright streetwear frame without flopping.",
        metricLabel: "Structure Retention",
        metricPct: 98,
      },
      {
        id: 1,
        top: "33%",
        left: "26%",
        code: "SPEC // 02",
        title: "Precision JACK Contrast Overlock",
        detail:
          "Stitched on industrial JACK multi-thread overlock machines for bold contrast seam definition and zero seam-splitting.",
        metricLabel: "Seam Tensile Grade",
        metricPct: 96,
      },
      {
        id: 2,
        top: "52%",
        left: "56%",
        code: "SPEC // 03",
        title: "Enzyme Stone-Washed Heavy Fleece",
        detail:
          "Plush brushed interior traps winter warmth while the outer cotton face carries an artisanal charcoal mineral wash.",
        metricLabel: "Thermal Comfort",
        metricPct: 95,
      },
      {
        id: 3,
        top: "74%",
        left: "48%",
        code: "SPEC // 04",
        title: "Reinforced Kangaroo Pocket & Rib Hem",
        detail:
          "Bar-tacked utility kangaroo pocket paired with high-recovery elastane rib cuffs that never stretch out.",
        metricLabel: "Wash Durability",
        metricPct: 97,
      },
    ],
  },
  "acid-tee": {
    label: "Stone Acid-Wash Tee",
    subtitle: "Heavyweight Combed Cotton · Unisex Drop-Shoulder",
    cutoutUrl: "/images/habbito/rack/rack-acid-black-orbit.webp",
    productSlug: "black-oversize-stone-acid-wash-tee-orbit",
    hotspots: [
      {
        id: 0,
        top: "21%",
        left: "50%",
        code: "SPEC // 01",
        title: "2.8cm Anti-Sag Lycra Rib Collar",
        detail:
          "Dense high-neck streetwear collar ribbing engineered to stay flat and snug around the neckline wash after wash.",
        metricLabel: "Collar Recovery",
        metricPct: 98,
      },
      {
        id: 1,
        top: "36%",
        left: "22%",
        code: "SPEC // 02",
        title: "Relaxed Unisex Drop-Shoulder Block",
        detail:
          "Proportioned for effortless drape on both men and women in M, L, XL & XXL—roomy sleeves without boxy stiffness.",
        metricLabel: "Airflow & Drape",
        metricPct: 96,
      },
      {
        id: 2,
        top: "46%",
        left: "51%",
        code: "SPEC // 03",
        title: "High-Definition Graphic Cure",
        detail:
          "Soft-hand screen & puff pigments heat-cured deep into the cotton fibers so prints never crack or peel.",
        metricLabel: "Print Longevity",
        metricPct: 95,
      },
      {
        id: 3,
        top: "76%",
        left: "54%",
        code: "SPEC // 04",
        title: "Pre-Shrunk Enzyme Stone Bath",
        detail:
          "Every tee undergoes an organic enzyme stone wash for vintage charcoal character and zero post-wash shrinkage.",
        metricLabel: "Zero-Shrink Guarantee",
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
  const { formatPrice, addToCart } = useStore();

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
    <section className="py-16 bg-[#181a15] text-[#f5f2ea] relative overflow-hidden">
      {/* Subtle Ambient Olive & Gold Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 18%, rgba(87,99,53,0.45), transparent 45%), radial-gradient(circle at 88% 78%, rgba(201,154,99,0.22), transparent 48%)",
        }}
      />

      <div className="velora-container relative z-10 space-y-20">
        {/* PART A: EXCLUSIVE COMBO DROPS ("Bro Combo ta joss 100/100!") */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#c99a63]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>02 // FULFILL YOUR HABIT BUNDLES</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                EXCLUSIVE 100/100{" "}
                <span className="text-[#c99a63]">COMBO DROPS</span>
              </h2>
              <p className="mt-1.5 max-w-xl text-xs text-[#b5b0a2] sm:text-sm">
                Curated head-to-toe Habbito outfits &amp; twin packs with instant
                bundle savings—ready for nationwide Cash on Delivery.
              </p>
            </div>

            <Link
              href="/shop?category=exclusive-combos"
              className="inline-flex items-center gap-2 rounded-full border border-[#c99a63]/45 bg-[#22261c] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#e6dfd3] transition hover:border-[#c99a63] hover:bg-[#576335]"
            >
              <span>All Combos</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#c99a63]" />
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
                  className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-[#2e3326] bg-[#20241b]/90 shadow-xl transition duration-500 hover:border-[#c99a63]/60 sm:grid-cols-12"
                >
                  {/* Combo Shoot Visual */}
                  <Link
                    href={`/product/${combo.slug}`}
                    className="relative min-h-[260px] overflow-hidden bg-[#141610] sm:col-span-5"
                  >
                    <img
                      src={combo.primaryImage}
                      alt={combo.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-106"
                    />
                    {saved > 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#c99a63] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#181a15] shadow-md">
                        Save {formatPrice(saved)}
                      </span>
                    )}
                  </Link>

                  {/* Interactive Bundle Picker */}
                  <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="rounded bg-[#576335] px-2 py-0.5 font-bold uppercase tracking-wider text-[#e6dfd3]">
                          {combo.badgeText || "COMBO PACK"}
                        </span>
                        <span className="font-mono text-[#a39e90]">
                          {combo.sku}
                        </span>
                      </div>

                      <Link
                        href={`/product/${combo.slug}`}
                        className="mt-2.5 block text-lg font-extrabold leading-snug text-white transition hover:text-[#c99a63]"
                      >
                        {combo.name}
                      </Link>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#b8b3a6]">
                        {combo.shortDescription}
                      </p>

                      {/* Price */}
                      <div className="mt-3.5 flex items-baseline gap-2.5">
                        <span className="text-2xl font-extrabold text-[#e6dfd3] tabular-nums">
                          {formatPrice(effPrice)}
                        </span>
                        {saved > 0 && (
                          <span className="text-sm text-[#8a867a] line-through tabular-nums">
                            {formatPrice(combo.priceUsd)}
                          </span>
                        )}
                      </div>

                      {/* Size Pills */}
                      {combo.sizes.length > 0 && (
                        <div className="mt-3.5">
                          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#a8a395]">
                            Bundle Size ({chosenSize}):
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
                                  className={`rounded-md border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                    active
                                      ? "border-[#c99a63] bg-[#576335] text-[#e6dfd3]"
                                      : "border-[#343a2b] bg-[#161912] text-[#c7c2b5] hover:border-[#c99a63]"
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

                    <div className="mt-5 flex items-center gap-2.5 pt-3 border-t border-[#2d3225]">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(combo, 1, {
                            size: chosenSize,
                            color: combo.colors[0]?.name,
                            openDrawer: true,
                          })
                        }
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#c99a63] px-4 text-xs font-extrabold uppercase tracking-wider text-[#181a15] transition hover:bg-[#dfaf76] cursor-pointer"
                      >
                        <span>Claim Combo</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={`/product/${combo.slug}`}
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#383e2e] px-3.5 text-xs font-semibold text-[#e6dfd3] transition hover:border-[#c99a63]"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART B: INTERACTIVE GARMENT CRAFT BLUEPRINT (HOTSPOTS) */}
        <div className="rounded-3xl border border-[#2f3526] bg-gradient-to-br from-[#20241b] via-[#1a1d15] to-[#141710] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Copy + Spec Readout */}
            <div className="space-y-5 lg:col-span-6">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#c99a63]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>03 // TEXTILE ENGINEERING ANATOMY</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  BUILT BEYOND THE SURFACE
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#b8b3a6] sm:text-sm">
                  পোশাকের ওপরের পালসিং গোল্ড পয়েন্টগুলোতে ক্লিক বা কার্সর নিয়ে Habbito-র ফ্যাব্রিক ও সেলাইয়ের নিখুঁত স্পেসিফিকেশন দেখুন।
                </p>
              </div>

              {/* Garment Blueprint Mode Switcher */}
              <div className="inline-flex rounded-full border border-[#323828] bg-[#141710] p-1">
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
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#576335] text-[#e6dfd3]"
                          : "text-[#a8a395] hover:text-white"
                      }`}
                    >
                      {BLUEPRINTS[key].label}
                    </button>
                  );
                })}
              </div>

              {/* Active Hotspot Spec Readout Card */}
              <div
                key={`${blueprintMode}-${activeSpot.id}`}
                className="habbito-hud-card rounded-2xl border border-[#c99a63]/40 bg-[#141710]/90 p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#c99a63]">
                    {activeSpot.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Atelier Verified
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-white">
                  {activeSpot.title}
                </h3>

                <p className="text-xs leading-relaxed text-[#c4bfb2]">
                  {activeSpot.detail}
                </p>

                {/* Animated Spec Meter */}
                <div className="pt-1">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#a8a395]">
                      {activeSpot.metricLabel}
                    </span>
                    <span className="font-mono text-[#c99a63]">
                      {activeSpot.metricPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#272b20]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#576335] to-[#c99a63] transition-all duration-500"
                      style={{ width: `${activeSpot.metricPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Selector Pills + Product Link */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  {bp.hotspots.map((spot, i) => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveSpotIdx(i)}
                      className={`h-8 w-8 rounded-full border text-xs font-bold transition cursor-pointer ${
                        i === activeSpotIdx
                          ? "border-[#c99a63] bg-[#c99a63] text-[#181a15]"
                          : "border-[#363c2c] bg-[#181b14] text-[#c7c2b5] hover:border-[#c99a63]"
                      }`}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>

                <Link
                  href={`/product/${bp.productSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c99a63] underline underline-offset-4 hover:text-white"
                >
                  <span>Shop This Piece</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Interactive Garment Stage with Pulsing Radar Hotspots */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto flex max-w-[420px] items-center justify-center rounded-2xl border border-[#2f3526] bg-[radial-gradient(circle_at_center,rgba(201,154,99,0.14)_0%,rgba(20,23,16,0.92)_70%)] p-6 min-h-[380px]">
                {/* Architectural Blueprint Grid Lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-[#c99a63]/20"
                />

                <img
                  src={bp.cutoutUrl}
                  alt={bp.label}
                  draggable={false}
                  className="pointer-events-none relative z-10 h-[320px] w-auto object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)] transition-all duration-500"
                />

                {/* Pulsing Gold Hotspots */}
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
                      className={`habbito-hotspot-ping absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-xs font-extrabold shadow-lg transition cursor-pointer ${
                        active
                          ? "scale-115 border-white bg-[#c99a63] text-[#181a15]"
                          : "border-[#c99a63] bg-[#181a15]/90 text-[#e6dfd3] hover:bg-[#576335]"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}

                <span className="absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-widest text-[#8e8a7d]">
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
