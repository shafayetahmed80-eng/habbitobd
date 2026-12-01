"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

const RACK_CUTOUT_BY_SKU: Record<string, string> = {
  "HBT-AW-001": "/images/habbito/rack/rack-acid-black-orbit.png",
  "HBT-WD-005": "/images/habbito/rack/rack-hoodie-contrast-charcoal.png",
  "HBT-SH-009": "/images/habbito/rack/rack-shirt-olive-cuban.png",
  "HBT-OS-004": "/images/habbito/rack/rack-white-habbito-tee.png",
  "HBT-AW-002": "/images/habbito/rack/rack-acid-navy-slate.png",
  "HBT-AW-003": "/images/habbito/rack/rack-acid-peace-black.png",
};

const RACK_CUTOUT_BY_IMG: Record<string, string> = {
  "/images/habbito/products/habitto-acid-wash-1.png":
    "/images/habbito/rack/rack-acid-black-orbit.png",
  "/images/habbito/products/habitto-acid-wash-2.png":
    "/images/habbito/rack/rack-acid-navy-slate.png",
  "/images/habbito/products/habitto-acid-wash-3.png":
    "/images/habbito/rack/rack-acid-peace-black.png",
  "/images/habbito/products/habitto-white-oversize-1.png":
    "/images/habbito/rack/rack-white-club-tee.png",
  "/images/habbito/products/habitto-white-oversize-2.png":
    "/images/habbito/rack/rack-white-habbito-tee.png",
  "/images/habbito/products/hbt-hoodie-charcoal.jpg":
    "/images/habbito/rack/rack-hoodie-contrast-charcoal.png",
  "/images/habbito/products/hbt-cuban-olive.jpg":
    "/images/habbito/rack/rack-shirt-olive-cuban.png",
};

const PREFERRED_SKU_ORDER = [
  "HBT-AW-001",
  "HBT-WD-005",
  "HBT-OS-004",
  "HBT-SH-009",
  "HBT-AW-002",
  "HBT-AW-003",
];

type RackFilter = "all" | "acid-wash" | "winter" | "tops";

interface HangerPhysicsBody {
  angle: number;
  angVel: number;
  lift: number;
  liftVel: number;
  shiftX: number;
  shiftVel: number;
}

export function StudioHangerHero({ products }: { products: ProductDTO[] }) {
  const {
    settings,
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
  } = useStore();

  const to = settings.themeOptions;
  const [studioDark, setStudioDark] = useState(
    to.heroStudioTheme === "obsidian-dark"
  );
  const [filter, setFilter] = useState<RackFilter>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("L");
  const [selectedColor, setSelectedColor] = useState<string>("");

  // DOM refs for 60/120fps rAF compositor-only spring-damper physics
  const railRowRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const gliderRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pivotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const physicsRef = useRef<{
    bodies: HangerPhysicsBody[];
    spotPx: number;
    spotVel: number;
    prevIdx: number;
    lastPointerX: number;
    lastPointerTime: number;
    cursorVx: number;
  }>({
    bodies: [],
    spotPx: 0,
    spotVel: 0,
    prevIdx: 0,
    lastPointerX: 0,
    lastPointerTime: 0,
    cursorVx: 0,
  });

  useEffect(() => {
    setStudioDark(to.heroStudioTheme === "obsidian-dark");
  }, [to.heroStudioTheme]);

  // Curate New Arrival / Studio Rack items from live database products
  const rackCatalog = useMemo(() => {
    const rackTagged = products.filter(
      (p) =>
        p.collectionTag?.toLowerCase() === "studio rack" ||
        p.tags.includes("hanger-hero") ||
        Boolean(RACK_CUTOUT_BY_SKU[p.sku])
    );
    const pool =
      rackTagged.length >= 4
        ? rackTagged
        : products.filter((p) => p.isFeatured).slice(0, 6);
    const base = pool.length > 0 ? pool : products.slice(0, 6);

    return [...base]
      .sort((a, b) => {
        const ia = PREFERRED_SKU_ORDER.indexOf(a.sku);
        const ib = PREFERRED_SKU_ORDER.indexOf(b.sku);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return 0;
      })
      .slice(0, 6);
  }, [products]);

  // Preload secondary model look images so HUD swap never stutters
  useEffect(() => {
    if (typeof window === "undefined") return;
    rackCatalog.forEach((item) => {
      if (item.secondaryImage) {
        const img = new window.Image();
        img.src = item.secondaryImage;
      }
    });
  }, [rackCatalog]);

  const filteredRack = useMemo(() => {
    if (filter === "all") return rackCatalog;
    const subset = rackCatalog.filter((p) => {
      const hay = `${p.name} ${p.categorySlug} ${p.tags.join(" ")}`.toLowerCase();
      if (filter === "acid-wash") return hay.includes("acid");
      if (filter === "winter")
        return hay.includes("winter") || hay.includes("hoodie");
      if (filter === "tops")
        return (
          hay.includes("shirt") ||
          hay.includes("oversize") ||
          hay.includes("white")
        );
      return true;
    });
    return subset.length > 0 ? subset : rackCatalog;
  }, [rackCatalog, filter]);

  const safeIdx = activeIndex < filteredRack.length ? activeIndex : 0;
  const activeProduct = filteredRack[safeIdx] ?? filteredRack[0] ?? null;

  useEffect(() => {
    if (!activeProduct) return;
    if (activeProduct.sizes.length > 0) {
      setSelectedSize((prev) =>
        activeProduct.sizes.includes(prev)
          ? prev
          : activeProduct.sizes.includes("L")
          ? "L"
          : activeProduct.sizes[0]
      );
    } else {
      setSelectedSize("");
    }
    setSelectedColor(activeProduct.colors[0]?.name ?? "");
  }, [activeProduct]);

  // Inject velocity-aware physical impulse whenever active item changes
  const selectSlot = useCallback((idx: number, impulseDir?: number) => {
    const ph = physicsRef.current;
    setActiveIndex((prev) => {
      if (prev === idx) return prev;
      const body = ph.bodies[idx];
      if (body) {
        const dir =
          impulseDir !== undefined && impulseDir !== 0
            ? impulseDir
            : idx > prev
            ? 1
            : -1;
        const speedBoost = Math.min(26, Math.abs(ph.cursorVx) * 18);
        body.angVel += dir * (28 + speedBoost);
        // Subtle sympathetic breeze nudge to adjacent garments as hanger swings forward
        if (ph.bodies[idx - 1]) ph.bodies[idx - 1].angVel -= dir * 10;
        if (ph.bodies[idx + 1]) ph.bodies[idx + 1].angVel += dir * 10;
      }
      ph.prevIdx = idx;
      return idx;
    });
  }, []);

  // Continuous 60/120fps rAF damped-spring physics loop (zero React re-renders per frame)
  useEffect(() => {
    const count = filteredRack.length;
    if (count === 0) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ph = physicsRef.current;
    while (ph.bodies.length < count) {
      ph.bodies.push({
        angle: 0,
        angVel: 0,
        lift: 0,
        liftVel: 0,
        shiftX: 0,
        shiftVel: 0,
      });
    }

    // Initialize spotlight x position immediately on mount/filter change
    const initialSlot = slotRefs.current[safeIdx];
    if (initialSlot && ph.spotPx === 0) {
      ph.spotPx = initialSlot.offsetLeft + initialSlot.offsetWidth / 2;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;
      const isDesktop = typeof window !== "undefined" ? window.innerWidth >= 640 : true;

      for (let i = 0; i < count; i++) {
        const b = ph.bodies[i];
        const isAct = i === safeIdx;

        if (reducedMotion) {
          b.angle = 0;
          b.lift = isAct ? 1 : 0;
          b.shiftX = 0;
        } else {
          // 1. Harmonic damped pendulum angle blended smoothly into continuous idle breeze
          const idleBreeze = isAct ? 0 : Math.sin(t * 1.15 + i * 0.95) * 0.45;
          const kAng = 118;
          const cAng = 8.4;
          const accAng = kAng * (idleBreeze - b.angle) - cAng * b.angVel;
          b.angVel += accAng * dt;
          b.angle += b.angVel * dt;

          // 2. Smooth spring elevation + scale forward from rail
          const targetLift = isAct ? 1 : 0;
          const accLift = 190 * (targetLift - b.lift) - 22 * b.liftVel;
          b.liftVel += accLift * dt;
          b.lift += b.liftVel * dt;

          // 3. Magnetic horizontal rack parting on desktop
          const targetShift =
            !isDesktop || isAct ? 0 : i < safeIdx ? -18 : 18;
          const accShift = 165 * (targetShift - b.shiftX) - 22 * b.shiftVel;
          b.shiftVel += accShift * dt;
          b.shiftX += b.shiftVel * dt;
        }

        const slotEl = slotRefs.current[i];
        const pivotEl = pivotRefs.current[i];
        const shadowEl = shadowRefs.current[i];

        if (slotEl) {
          slotEl.style.transform = `translate3d(${b.shiftX.toFixed(2)}px, 0, 0)`;
        }
        if (pivotEl) {
          const liftY = -b.lift * 8;
          const sc = 0.935 + b.lift * 0.175;
          pivotEl.style.transform = `translate3d(0, ${liftY.toFixed(
            2
          )}px, 0) rotate(${b.angle.toFixed(3)}deg) scale3d(${sc.toFixed(
            4
          )}, ${sc.toFixed(4)}, 1)`;
        }
        if (shadowEl) {
          const shScale = 0.52 + b.lift * 0.48;
          const shOpacity = 0.16 + b.lift * 0.22;
          shadowEl.style.transform = `translate3d(0, 0, 0) scaleX(${shScale.toFixed(
            3
          )})`;
          shadowEl.style.opacity = shOpacity.toFixed(3);
        }
      }

      // 4. Spotlight + Brass Rail Glider spring tracking real DOM center X
      const activeSlotEl = slotRefs.current[safeIdx];
      const railEl = railRowRef.current;
      if (activeSlotEl && railEl) {
        const scrollLeft = railEl.scrollLeft || 0;
        const targetSpotPx =
          activeSlotEl.offsetLeft + activeSlotEl.offsetWidth / 2 - scrollLeft;
        if (reducedMotion) {
          ph.spotPx = targetSpotPx;
        } else {
          const accSpot = 180 * (targetSpotPx - ph.spotPx) - 23 * ph.spotVel;
          ph.spotVel += accSpot * dt;
          ph.spotPx += ph.spotVel * dt;
        }

        if (spotlightRef.current) {
          spotlightRef.current.style.transform = `translate3d(${(
            ph.spotPx - 160
          ).toFixed(2)}px, 0, 0)`;
        }
        if (gliderRef.current) {
          gliderRef.current.style.transform = `translate3d(${(
            ph.spotPx - 20
          ).toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [filteredRack.length, safeIdx]);

  function handleRailPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const ph = physicsRef.current;
    const now = performance.now();
    const dtMs = now - ph.lastPointerTime;
    if (ph.lastPointerTime > 0 && dtMs > 0 && dtMs < 120) {
      ph.cursorVx = (e.clientX - ph.lastPointerX) / dtMs; // px/ms
    }
    ph.lastPointerX = e.clientX;
    ph.lastPointerTime = now;
  }

  if (!activeProduct) return null;

  const effectivePrice = activeProduct.salePriceUsd ?? activeProduct.priceUsd;
  const hasDiscount =
    activeProduct.salePriceUsd !== null &&
    activeProduct.salePriceUsd < activeProduct.priceUsd;
  const savedUsd = hasDiscount
    ? Number((activeProduct.priceUsd - activeProduct.salePriceUsd!).toFixed(2))
    : 0;

  function getCutoutUrl(p: ProductDTO): string | null {
    return (
      RACK_CUTOUT_BY_SKU[p.sku] ||
      RACK_CUTOUT_BY_IMG[p.primaryImage] ||
      null
    );
  }

  function stepItem(delta: number) {
    const next = (safeIdx + delta + filteredRack.length) % filteredRack.length;
    selectSlot(next, delta > 0 ? 1 : -1);
  }

  const wished = isInWishlist(activeProduct.id);

  return (
    <section
      aria-label="Habbito New Arrivals Interactive Garment Rack"
      className="relative overflow-hidden border-b border-[#ded8ca]"
    >
      {/* Main Architectural Studio Backdrop */}
      <div
        className={`relative transition-colors duration-500 ${
          studioDark
            ? "bg-gradient-to-br from-[#141611] via-[#1b1f16] to-[#11130e] text-[#f5f2ea]"
            : "bg-gradient-to-br from-[#f5f1e8] via-[#ebe4d6] to-[#e1d9c8] text-[#181a15]"
        }`}
      >
        {/* Subtle Architectural Wall Texture & Sunbeam Diagonal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: studioDark
              ? "linear-gradient(122deg, transparent 12%, rgba(201,154,99,0.09) 28%, transparent 46%), radial-gradient(circle at 80% 15%, rgba(87,99,53,0.18), transparent 55%)"
              : "linear-gradient(122deg, transparent 10%, rgba(255,252,244,0.68) 27%, transparent 45%), linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(24,26,21,0.04) 100%)",
          }}
        />

        {/* Architectural Plinth Step Line near Floor */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 border-t ${
            studioDark
              ? "border-[#2a2f22] bg-[#10120d]/70"
              : "border-[#d5ccb9] bg-[#dfd6c4]/55"
          }`}
        />

        <div className="velora-container relative z-10 py-6 sm:py-8 lg:py-10">
          {/* Top Studio Controls Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#c99a63]/45 bg-[#181a15]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#e6dfd3] shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#c99a63] animate-pulse" />
              <span>{to.heroRackTitle || "NEW ARRIVALS // STUDIO RACK"}</span>
            </div>

            {/* Rack Filter Pills + Studio Lighting Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex items-center gap-1 rounded-full border p-1 text-xs backdrop-blur-md ${
                  studioDark
                    ? "border-[#2e3326] bg-[#1d2118]/85"
                    : "border-[#d4cbb9] bg-white/70"
                }`}
              >
                {(
                  [
                    { id: "all", label: "All Drop" },
                    { id: "acid-wash", label: "Acid Wash" },
                    { id: "winter", label: "Winter" },
                    { id: "tops", label: "Tees & Shirts" },
                  ] as { id: RackFilter; label: string }[]
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFilter(tab.id);
                        selectSlot(0, 1);
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#576335] text-[#e6dfd3] shadow-xs"
                          : studioDark
                          ? "text-[#b6b1a4] hover:text-white"
                          : "text-[#575850] hover:text-[#181a15]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStudioDark((prev) => !prev)}
                title="Switch Studio Lighting"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer backdrop-blur-md ${
                  studioDark
                    ? "border-[#c99a63]/50 bg-[#22271c] text-[#e6dfd3] hover:border-[#c99a63]"
                    : "border-[#cfc6b4] bg-white/80 text-[#181a15] hover:border-[#576335]"
                }`}
              >
                {studioDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#c99a63]" />
                    <span className="hidden sm:inline">Stone Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#576335]" />
                    <span className="hidden sm:inline">Obsidian Studio</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Main Interactive Stage: 7-Col Garment Rail + 5-Col Frosted Product HUD */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-7">
            {/* LEFT / CENTER: 3D Brushed-Chrome Boutique Garment Rail */}
            <div
              onPointerMove={handleRailPointerMove}
              className="relative lg:col-span-7 xl:col-span-8"
            >
              {/* Overhead GPU-Composited Dynamic Studio Softbox Spotlight */}
              <div
                ref={spotlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-0 z-0 h-[470px] w-80 rounded-full will-change-transform"
                style={{
                  background: studioDark
                    ? "radial-gradient(circle, rgba(201,154,99,0.28) 0%, rgba(201,154,99,0.08) 48%, transparent 72%)"
                    : "radial-gradient(circle, rgba(255,251,240,0.92) 0%, rgba(201,154,99,0.20) 45%, transparent 72%)",
                }}
              />

              {/* Subtle Instruction & Navigation Strip */}
              <div className="relative z-20 mb-3 flex items-center justify-between text-xs">
                <p
                  className={`flex items-center gap-1.5 font-medium ${
                    studioDark ? "text-[#bdb8aa]" : "text-[#5c5d55]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#c99a63]" />
                  <span>
                    হ্যাঙ্গারে সাজানো পোশাকে কার্সর নিন বা ট্যাপ করুন · Hover to inspect
                  </span>
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepItem(-1)}
                    aria-label="Previous garment on rail"
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition cursor-pointer ${
                      studioDark
                        ? "border-[#323829] bg-[#1d2118] text-[#e6dfd3] hover:border-[#c99a63]"
                        : "border-[#cfc6b4] bg-white/80 text-[#181a15] hover:border-[#576335]"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-1 font-mono text-[11px] font-semibold opacity-75">
                    0{safeIdx + 1} / 0{filteredRack.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepItem(1)}
                    aria-label="Next garment on rail"
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition cursor-pointer ${
                      studioDark
                        ? "border-[#323829] bg-[#1d2118] text-[#e6dfd3] hover:border-[#c99a63]"
                        : "border-[#cfc6b4] bg-white/80 text-[#181a15] hover:border-[#576335]"
                    }`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* THE 3D BRUSHED-CHROME & GOLD GARMENT RAIL */}
              <div className="relative pt-6 pb-2">
                {/* Horizontal Cylindrical Chrome Bar */}
                <div
                  aria-hidden="true"
                  className="relative z-20 mx-auto h-3 w-full rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
                  style={{
                    background:
                      "linear-gradient(180deg, #fafafa 0%, #d4d4d8 26%, #52525b 62%, #27272a 82%, #e4e4e7 100%)",
                  }}
                >
                  {/* Left & Right Olive + Gold Wall End-Mounts */}
                  <div className="absolute -left-1.5 -top-2 h-7 w-3.5 rounded-sm border border-[#c99a63]/70 bg-[#576335] shadow-md" />
                  <div className="absolute -right-1.5 -top-2 h-7 w-3.5 rounded-sm border border-[#c99a63]/70 bg-[#576335] shadow-md" />

                  {/* Smooth Spring-Tracked Brass Rail Glider Accent */}
                  <div
                    ref={gliderRef}
                    className="pointer-events-none absolute -top-0.5 left-0 hidden h-4 w-10 rounded-full bg-gradient-to-r from-transparent via-[#c99a63]/90 to-transparent opacity-80 sm:block will-change-transform"
                  />
                </div>

                {/* Hanging Garments Row (Equal-Width Non-Overlapping Pointer Columns + GPU Spring Transforms) */}
                <div
                  ref={railRowRef}
                  className="relative z-30 -mt-2.5 flex snap-x snap-mandatory items-start justify-between gap-2 overflow-x-auto pb-4 pt-2 sm:gap-1 sm:overflow-visible"
                >
                  {filteredRack.map((item, idx) => {
                    const isActive = idx === safeIdx;
                    const cutout = getCutoutUrl(item);
                    const itemPrice = item.salePriceUsd ?? item.priceUsd;

                    return (
                      <div
                        key={item.id}
                        ref={(el) => {
                          slotRefs.current[idx] = el;
                        }}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== "touch") {
                            selectSlot(idx);
                          }
                        }}
                        onFocus={() => selectSlot(idx)}
                        onClick={() => selectSlot(idx)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${item.name} on hanger`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectSlot(idx);
                          }
                        }}
                        className={`group relative flex min-w-[128px] flex-1 cursor-pointer flex-col items-center focus:outline-none sm:min-w-0 will-change-transform ${
                          isActive ? "z-40 opacity-100" : "z-20 opacity-88"
                        }`}
                        style={{
                          transition: "opacity 260ms ease",
                        }}
                      >
                        {/* Floating Price Tag Pill above Rail on Active Item */}
                        <div
                          className={`pointer-events-none absolute -top-7 z-40 whitespace-nowrap rounded-full border border-[#c99a63]/70 bg-[#181a15] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#e6dfd3] shadow-md transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isActive
                              ? "translate-y-0 scale-100 opacity-100"
                              : "translate-y-2 scale-90 opacity-0"
                          }`}
                        >
                          {formatPrice(itemPrice)}
                        </div>

                        {/* Brass/Gold Rail Ring Collar Right on the Chrome Bar */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none h-3.5 w-2 rounded-xs border transition-[transform,background-color,border-color] duration-300 ${
                            isActive
                              ? "scale-125 border-[#fff3d6] bg-[#c99a63]"
                              : "border-[#71717a] bg-[#a1a1aa]"
                          }`}
                        />

                        {/* Swinging Hanger + Garment Silhouette (Driven by rAF Spring-Damper Physics) */}
                        <div
                          ref={(el) => {
                            pivotRefs.current[idx] = el;
                          }}
                          className="habbito-hanger-pivot pointer-events-none -mt-1 flex flex-col items-center"
                        >
                          {cutout ? (
                            <img
                              src={cutout}
                              alt={item.name}
                              draggable={false}
                              className="pointer-events-none h-[220px] w-auto max-w-[195px] object-contain select-none sm:h-[265px] sm:max-w-[230px] xl:h-[305px] xl:max-w-[265px]"
                            />
                          ) : (
                            /* Automatic Sculpted Hanger Frame for Any Custom Admin Product */
                            <div className="pointer-events-none flex flex-col items-center">
                              <svg
                                viewBox="0 0 120 42"
                                className="h-9 w-28 overflow-visible"
                              >
                                <path
                                  d="M60 2 C60 -4, 69 -4, 69 4 C69 10, 60 11, 60 17 L60 22"
                                  fill="none"
                                  stroke="#c99a63"
                                  strokeWidth="2.6"
                                  strokeLinecap="round"
                                />
                                <path
                                  d="M16 40 Q60 16 104 40 L99 42 Q60 23 21 42 Z"
                                  fill="#c89d66"
                                  stroke="#9a6f3a"
                                  strokeWidth="1.2"
                                />
                              </svg>
                              <div className="-mt-1 h-[195px] w-[148px] overflow-hidden rounded-lg border border-[#c99a63]/40 bg-white p-1.5 shadow-md sm:h-[230px] sm:w-[172px]">
                                <img
                                  src={item.primaryImage}
                                  alt={item.name}
                                  draggable={false}
                                  className="h-full w-full rounded object-cover"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Active GPU-Only Floor Shadow Ellipse (ScaleX + Opacity, Zero Width Recalc) */}
                        <div
                          ref={(el) => {
                            shadowRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          className="pointer-events-none mt-2 h-2.5 w-28 rounded-full bg-black/75 blur-[3px] will-change-transform sm:w-36"
                          style={{ opacity: 0.2 }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Rail Quick-Select Indicator Bars */}
                <div className="mt-1 flex items-center justify-center gap-2">
                  {filteredRack.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSlot(idx)}
                      aria-label={`Select ${item.name}`}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                        idx === safeIdx
                          ? "w-8 bg-[#576335]"
                          : studioDark
                          ? "w-2.5 bg-white/20 hover:bg-white/40"
                          : "w-2.5 bg-[#181a15]/20 hover:bg-[#181a15]/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: PERSISTENT FROSTED-GLASS LIVE PRODUCT DETAILS HUD CARD (Zero Backdrop Remount Flash) */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div
                className={`relative overflow-hidden rounded-2xl border p-5 shadow-[0_24px_60px_rgba(20,22,16,0.16)] backdrop-blur-xl transition-colors duration-300 sm:p-6 ${
                  studioDark
                    ? "border-[#c99a63]/35 bg-[#1c2017]/88 text-[#f5f2ea]"
                    : "border-white/80 bg-white/82 text-[#181a15]"
                }`}
              >
                <div key={activeProduct.id} className="habbito-hud-content">
                  {/* Top Badge + SKU + Quick Actions */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#576335] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6dfd3]">
                        {activeProduct.badgeText || "NEW DROP"}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          studioDark ? "text-[#a8a499]" : "text-[#686a61]"
                        }`}
                      >
                        {activeProduct.sku}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {to.enableQuickView && (
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(activeProduct)}
                          title="Quick View Modal"
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                            studioDark
                              ? "border-[#323829] bg-[#252a1e] text-[#e6dfd3] hover:border-[#c99a63]"
                              : "border-[#e2ddd2] bg-white text-[#181a15] hover:border-[#576335]"
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {to.enableWishlist && (
                        <button
                          type="button"
                          onClick={() => toggleWishlist(activeProduct)}
                          title="Save to Wishlist"
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                            wished
                              ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                              : studioDark
                              ? "border-[#323829] bg-[#252a1e] text-[#e6dfd3] hover:border-[#c99a63]"
                              : "border-[#e2ddd2] bg-white text-[#181a15] hover:border-[#576335]"
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${wished ? "fill-current" : ""}`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Product Title + Secondary Model Look Thumbnail */}
                  <div className="mt-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c99a63]">
                        {activeProduct.categoryName}
                      </p>
                      <Link
                        href={`/product/${activeProduct.slug}`}
                        className="mt-1 block text-lg font-extrabold leading-snug transition hover:text-[#576335] sm:text-[19px]"
                      >
                        {activeProduct.name}
                      </Link>
                    </div>

                    {activeProduct.secondaryImage && (
                      <Link
                        href={`/product/${activeProduct.slug}`}
                        title="View On-Model Look"
                        className="group relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-[#c99a63]/45 shadow-xs"
                      >
                        <img
                          src={activeProduct.secondaryImage}
                          alt={`${activeProduct.name} model look`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                        />
                      </Link>
                    )}
                  </div>

                  {/* Fabric / Construction Spec Highlight */}
                  <p
                    className={`mt-2.5 line-clamp-2 text-xs leading-relaxed ${
                      studioDark ? "text-[#c4bfb2]" : "text-[#585951]"
                    }`}
                  >
                    {activeProduct.shortDescription}
                  </p>

                  {activeProduct.specs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeProduct.specs.slice(0, 2).map((sp) => (
                        <span
                          key={sp.label}
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            studioDark
                              ? "border-[#313728] bg-[#141710]/70 text-[#dfd9cb]"
                              : "border-[#e3ded3] bg-[#f7f5f0] text-[#2a2d24]"
                          }`}
                        >
                          {sp.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Live BDT Price Row */}
                  <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-t border-b border-[#c99a63]/20 py-3">
                    <span className="text-2xl font-extrabold tracking-tight tabular-nums">
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount && (
                      <>
                        <span
                          className={`text-sm line-through tabular-nums ${
                            studioDark ? "text-[#8e8a7e]" : "text-[#8b8c84]"
                          }`}
                        >
                          {formatPrice(activeProduct.priceUsd)}
                        </span>
                        <span className="rounded-full bg-[#c99a63]/20 px-2 py-0.5 text-[11px] font-bold text-[#9d6e34] dark:text-[#e2b67d]">
                          Save {formatPrice(savedUsd)}
                        </span>
                      </>
                    )}
                    <span className="ml-auto text-[11px] font-semibold text-emerald-600">
                      ●{" "}
                      {activeProduct.stock > 0 ? "Ready for COD" : "Out of Stock"}
                    </span>
                  </div>

                  {/* Color Swatches */}
                  {activeProduct.colors.length > 0 && (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-medium ${
                          studioDark ? "text-[#b8b3a6]" : "text-[#5c5d55]"
                        }`}
                      >
                        Color:{" "}
                        <strong
                          className={studioDark ? "text-white" : "text-[#181a15]"}
                        >
                          {selectedColor || activeProduct.colors[0].name}
                        </strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {activeProduct.colors.map((c) => {
                          const chosen = selectedColor === c.name;
                          return (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => setSelectedColor(c.name)}
                              title={c.name}
                              className={`h-5 w-5 rounded-full border transition cursor-pointer ${
                                chosen
                                  ? "scale-110 ring-2 ring-[#c99a63] ring-offset-1"
                                  : "opacity-80 hover:opacity-100"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Interactive Size Selector (M, L, XL, XXL) */}
                  {activeProduct.sizes.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span
                          className={
                            studioDark ? "text-[#b8b3a6]" : "text-[#5c5d55]"
                          }
                        >
                          Select Size:
                        </span>
                        <span className="font-semibold text-[#c99a63]">
                          {selectedSize} · Relaxed Fit
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProduct.sizes.map((sz) => {
                          const chosen = sz === selectedSize;
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setSelectedSize(sz)}
                              className={`min-w-[40px] rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                                chosen
                                  ? "border-[#576335] bg-[#576335] text-[#e6dfd3] shadow-xs"
                                  : studioDark
                                  ? "border-[#323829] bg-[#141710] text-[#e6dfd3] hover:border-[#c99a63]"
                                  : "border-[#dcd6c8] bg-white text-[#181a15] hover:border-[#576335]"
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={activeProduct.stock <= 0}
                      onClick={() =>
                        addToCart(activeProduct, 1, {
                          size: selectedSize || undefined,
                          color: selectedColor || undefined,
                          openDrawer: true,
                        })
                      }
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#181a15] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#e6dfd3] shadow-md transition hover:bg-[#576335] disabled:opacity-50 cursor-pointer"
                    >
                      <span>Add to Bag</span>
                      <ArrowRight className="h-4 w-4 text-[#c99a63]" />
                    </button>

                    <Link
                      href={`/product/${activeProduct.slug}`}
                      className={`inline-flex h-11 items-center justify-center rounded-xl border px-4 text-xs font-bold uppercase tracking-wider transition ${
                        studioDark
                          ? "border-[#363c2c] bg-[#23281d] text-[#e6dfd3] hover:border-[#c99a63]"
                          : "border-[#d8d1c2] bg-white text-[#181a15] hover:border-[#181a15]"
                      }`}
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Kinetic Streetwear Motion Ticker Strip */}
      <div className="overflow-hidden border-t border-[#2b2f24] bg-[#181a15] py-2.5 text-[#e6dfd3]">
        <div className="habbito-marquee-track text-[11px] font-bold uppercase tracking-[0.22em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              <span className="px-6 text-[#c99a63]">
                ★ HABBITO STREETWEAR STUDIO
              </span>
              <span className="px-6">• STYLE • COMFORT • ELEGANCE</span>
              <span className="px-6 text-[#c99a63]">
                • SOMETIMES SATISFACTION REQUIRES FULFILLING YOUR HABITS
              </span>
              <span className="px-6">
                • CONTRAST &amp; STONE ACID WASH WINTER DROP
              </span>
              <span className="px-6 text-[#c99a63]">
                • NATIONWIDE COD &amp; OUTLET 01 BAHADDARHAT PICKUP
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
