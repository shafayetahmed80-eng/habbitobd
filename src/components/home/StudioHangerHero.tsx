"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  GripHorizontal,
  Heart,
  Moon,
  Sun,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

const MAX_RACK_ITEMS = 12;

const RACK_CUTOUT_BY_SKU: Record<string, string> = {
  "HBT-AW-001": "/images/habbito/rack/rack-acid-black-orbit.webp",
  "HBT-WD-005": "/images/habbito/rack/rack-hoodie-contrast-charcoal.webp",
  "HBT-OS-004": "/images/habbito/rack/rack-white-club-tee.webp",
  "HBT-SH-009": "/images/habbito/rack/rack-shirt-olive-cuban.webp",
  "HBT-WD-006": "/images/habbito/rack/rack-hoodie-maroon.webp",
  "HBT-AW-002": "/images/habbito/rack/rack-acid-navy-slate.webp",
  "HBT-PL-011": "/images/habbito/rack/rack-polo-olive.webp",
  "HBT-RG-007": "/images/habbito/rack/rack-black-script-tee.webp",
  "HBT-SH-010": "/images/habbito/rack/rack-shirt-indigo-oxford.webp",
  "HBT-AW-003": "/images/habbito/rack/rack-acid-peace-black.webp",
  "HBT-WN-014": "/images/habbito/rack/rack-sweatshirt-black.webp",
  "HBT-PP-008": "/images/habbito/rack/rack-pants-piphen-black.webp",
};

const RACK_CUTOUT_BY_IMG: Record<string, string> = {
  "/images/habbito/products/habitto-acid-wash-1.png":
    "/images/habbito/rack/rack-acid-black-orbit.webp",
  "/images/habbito/products/habitto-acid-wash-2.png":
    "/images/habbito/rack/rack-acid-navy-slate.webp",
  "/images/habbito/products/habitto-acid-wash-3.png":
    "/images/habbito/rack/rack-acid-peace-black.webp",
  "/images/habbito/products/habitto-white-oversize-1.png":
    "/images/habbito/rack/rack-white-club-tee.webp",
  "/images/habbito/products/habitto-white-oversize-2.png":
    "/images/habbito/rack/rack-white-club-tee.webp",
  "/images/habbito/products/hbt-hoodie-charcoal.jpg":
    "/images/habbito/rack/rack-hoodie-contrast-charcoal.webp",
  "/images/habbito/products/hbt-hoodie-maroon.jpg":
    "/images/habbito/rack/rack-hoodie-maroon.webp",
  "/images/habbito/products/hbt-cuban-olive.jpg":
    "/images/habbito/rack/rack-shirt-olive-cuban.webp",
  "/images/habbito/products/hbt-polo-olive.jpg":
    "/images/habbito/rack/rack-polo-olive.webp",
  "/images/habbito/products/habitto-streetwear-shoot-3.jpg":
    "/images/habbito/rack/rack-black-script-tee.webp",
  "/images/habbito/products/hbt-oxford-blue.jpg":
    "/images/habbito/rack/rack-shirt-indigo-oxford.webp",
  "/images/habbito/products/hbt-sweatshirt-black.jpg":
    "/images/habbito/rack/rack-sweatshirt-black.webp",
  "/images/habbito/products/habitto-streetwear-shoot-2.jpg":
    "/images/habbito/rack/rack-pants-piphen-black.webp",
};

// Fabric-weight inertia multipliers (heavier winter fleece swings slower than airy shirts/tees)
const GARMENT_MASS_BY_SKU: Record<string, number> = {
  "HBT-WD-005": 1.38,
  "HBT-WD-006": 1.38,
  "HBT-WN-014": 1.3,
  "HBT-PP-008": 1.18,
  "HBT-SH-010": 1.08,
  "HBT-PL-011": 0.92,
  "HBT-OS-004": 0.88,
  "HBT-RG-007": 0.88,
  "HBT-AW-001": 0.86,
  "HBT-AW-002": 0.86,
  "HBT-AW-003": 0.86,
  "HBT-SH-009": 0.78,
};

// Alternating showroom color & silhouette visual-merchandising sequence
const PREFERRED_SKU_ORDER = [
  "HBT-AW-001", // 01 Washed Black Orbit Tee
  "HBT-WD-005", // 02 Charcoal Contrast Stitch Hoodie
  "HBT-OS-004", // 03 Warm Cream Studio Club Tee
  "HBT-SH-009", // 04 Olive Moss Cuban Shirt
  "HBT-WD-006", // 05 Deep Maroon Pullover Hoodie
  "HBT-AW-002", // 06 Slate Navy Acid Wash Tee
  "HBT-PL-011", // 07 Forest Olive Smart Pique Polo
  "HBT-RG-007", // 08 Jet Black Brush-Script Tee
  "HBT-SH-010", // 09 Washed Indigo Oxford Button-Up
  "HBT-AW-003", // 10 Peace Black Acid Wash Tee
  "HBT-WN-014", // 11 Charcoal Brushed Fleece Crewneck
  "HBT-PP-008", // 12 Black Contrast-Piping Sweatpants (Clip Hanger)
];

type RackFilter = "all" | "acid-wash" | "winter" | "tops";

interface HangerPhysicsBody {
  angle: number;
  angVel: number;
  lift: number;
  liftVel: number;
  shiftX: number;
  shiftVel: number;
  dirty: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function matchesFilter(p: ProductDTO, f: RackFilter): boolean {
  if (f === "all") return true;
  const hay = `${p.sku} ${p.name} ${p.categorySlug} ${p.tags.join(" ")}`.toLowerCase();
  if (f === "acid-wash") return hay.includes("acid");
  if (f === "winter") {
    return (
      p.categorySlug === "winter-hoodies" ||
      hay.includes("hoodie") ||
      hay.includes("sweatshirt") ||
      hay.includes("winter")
    );
  }
  if (f === "tops") {
    return (
      p.categorySlug === "shirts-polos" ||
      p.categorySlug === "oversized-tees"
    );
  }
  return true;
}

export function StudioHangerHero({ products }: { products: ProductDTO[] }) {
  const {
    settings,
    lang,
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
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDraggingRail, setIsDraggingRail] = useState(false);

  // DOM refs for zero-layout-thrash GPU-composited spring physics
  const railRowRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const gliderRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pivotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wakePhysicsRef = useRef<(() => void) | null>(null);

  // Cached layout geometry (never read offsetLeft/clientWidth inside rAF)
  const geomRef = useRef<{
    slotLefts: number[];
    slotWidths: number[];
    clientWidth: number;
    maxScroll: number;
    scrollLeft: number;
    isDesktop: boolean;
    canLeft: boolean;
    canRight: boolean;
  }>({
    slotLefts: [],
    slotWidths: [],
    clientWidth: 760,
    maxScroll: 0,
    scrollLeft: 0,
    isDesktop: true,
    canLeft: false,
    canRight: true,
  });

  const dragStateRef = useRef<{
    pointerDown: boolean;
    startX: number;
    startScrollLeft: number;
    movedPx: number;
    lastDragX: number;
  }>({
    pointerDown: false,
    startX: 0,
    startScrollLeft: 0,
    movedPx: 0,
    lastDragX: 0,
  });

  const physicsRef = useRef<{
    bodies: HangerPhysicsBody[];
    spotPx: number;
    spotVel: number;
    lastPointerX: number;
    lastPointerTime: number;
    cursorVx: number;
  }>({
    bodies: [],
    spotPx: 0,
    spotVel: 0,
    lastPointerX: 0,
    lastPointerTime: 0,
    cursorVx: 0,
  });

  useEffect(() => {
    setStudioDark(to.heroStudioTheme === "obsidian-dark");
  }, [to.heroStudioTheme]);

  // Curate up to 12 Studio Rack items from live database products
  const rackCatalog = useMemo(() => {
    const rackTagged = products.filter(
      (p) =>
        Boolean(RACK_CUTOUT_BY_SKU[p.sku]) ||
        Boolean(RACK_CUTOUT_BY_IMG[p.primaryImage]) ||
        p.collectionTag?.toLowerCase() === "studio rack" ||
        p.tags.includes("hanger-hero")
    );
    const pool =
      rackTagged.length >= 6
        ? rackTagged
        : [
            ...rackTagged,
            ...products.filter((p) => !rackTagged.some((r) => r.id === p.id)),
          ];

    return [...pool]
      .sort((a, b) => {
        const ia = PREFERRED_SKU_ORDER.indexOf(a.sku);
        const ib = PREFERRED_SKU_ORDER.indexOf(b.sku);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return 0;
      })
      .slice(0, MAX_RACK_ITEMS);
  }, [products]);

  const filterCounts = useMemo(
    () => ({
      all: rackCatalog.length,
      "acid-wash": rackCatalog.filter((p) => matchesFilter(p, "acid-wash")).length,
      winter: rackCatalog.filter((p) => matchesFilter(p, "winter")).length,
      tops: rackCatalog.filter((p) => matchesFilter(p, "tops")).length,
    }),
    [rackCatalog]
  );

  // Preload secondary model look images lazily during idle time so initial paint stays instant
  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      rackCatalog.slice(0, 6).forEach((item) => {
        if (item.secondaryImage) {
          const img = new window.Image();
          img.src = item.secondaryImage;
        }
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [rackCatalog]);

  const filteredRack = useMemo(() => {
    if (filter === "all") return rackCatalog;
    const subset = rackCatalog.filter((p) => matchesFilter(p, filter));
    return subset.length > 0 ? subset : rackCatalog;
  }, [rackCatalog, filter]);

  const safeIdx = activeIndex < filteredRack.length ? activeIndex : 0;
  const activeProduct = filteredRack[safeIdx] ?? filteredRack[0] ?? null;

  const updateScrollButtonsFromCache = useCallback(() => {
    const g = geomRef.current;
    const nextLeft = g.scrollLeft > 8;
    const nextRight = g.scrollLeft < g.maxScroll - 8;
    if (nextLeft !== g.canLeft) {
      g.canLeft = nextLeft;
      setCanScrollLeft(nextLeft);
    }
    if (nextRight !== g.canRight) {
      g.canRight = nextRight;
      setCanScrollRight(nextRight);
    }
  }, []);

  const measureGeometry = useCallback(() => {
    const rail = railRowRef.current;
    if (!rail) return;
    const g = geomRef.current;
    g.clientWidth = rail.clientWidth;
    g.maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    g.scrollLeft = rail.scrollLeft;
    g.isDesktop = typeof window !== "undefined" ? window.innerWidth >= 640 : true;
    g.slotLefts = filteredRack.map((_, i) => slotRefs.current[i]?.offsetLeft ?? 0);
    g.slotWidths = filteredRack.map((_, i) => slotRefs.current[i]?.offsetWidth ?? 148);
    updateScrollButtonsFromCache();
    wakePhysicsRef.current?.();
  }, [filteredRack, updateScrollButtonsFromCache]);

  useEffect(() => {
    measureGeometry();
    window.addEventListener("resize", measureGeometry);
    return () => window.removeEventListener("resize", measureGeometry);
  }, [measureGeometry]);

  const handleRailScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      geomRef.current.scrollLeft = e.currentTarget.scrollLeft;
      updateScrollButtonsFromCache();
      wakePhysicsRef.current?.();
    },
    [updateScrollButtonsFromCache]
  );

  const scrollSlotIntoRackView = useCallback(
    (idx: number, mode: "center" | "edge-nudge") => {
      const rail = railRowRef.current;
      const g = geomRef.current;
      if (!rail || g.maxScroll <= 4) return;

      const sLeft = g.slotLefts[idx] ?? 0;
      const sWidth = g.slotWidths[idx] ?? 148;
      const slotCenter = sLeft + sWidth / 2;

      if (mode === "center") {
        const target = Math.max(
          0,
          Math.min(g.maxScroll, slotCenter - g.clientWidth / 2)
        );
        rail.scrollTo({ left: target, behavior: "smooth" });
        return;
      }

      const visLeft = sLeft - g.scrollLeft;
      const visRight = visLeft + sWidth;
      const margin = 40;
      if (visLeft < margin) {
        rail.scrollTo({
          left: Math.max(0, sLeft - margin - 24),
          behavior: "smooth",
        });
      } else if (visRight > g.clientWidth - margin) {
        rail.scrollTo({
          left: Math.min(g.maxScroll, sLeft + sWidth - g.clientWidth + margin + 24),
          behavior: "smooth",
        });
      }
    },
    []
  );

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

  // Inject velocity-aware & fabric-mass-aware physical impulse and wake physics loop
  const selectSlot = useCallback(
    (
      idx: number,
      opts?: { impulseDir?: number; scrollMode?: "center" | "edge-nudge" | "none" }
    ) => {
      const ph = physicsRef.current;
      const targetItem = filteredRack[idx];
      const mass = targetItem ? GARMENT_MASS_BY_SKU[targetItem.sku] ?? 1.0 : 1.0;

      setActiveIndex((prev) => {
        if (prev !== idx) {
          const body = ph.bodies[idx];
          if (body) {
            const dir =
              opts?.impulseDir !== undefined && opts.impulseDir !== 0
                ? opts.impulseDir
                : idx > prev
                ? 1
                : -1;
            const speedBoost = Math.min(20, Math.abs(ph.cursorVx) * 14);
            body.angVel += (dir * (22 + speedBoost)) / mass;
            body.dirty = true;
            if (ph.bodies[idx - 1]) {
              ph.bodies[idx - 1].angVel -= (dir * 8) / mass;
              ph.bodies[idx - 1].dirty = true;
            }
            if (ph.bodies[idx + 1]) {
              ph.bodies[idx + 1].angVel += (dir * 8) / mass;
              ph.bodies[idx + 1].dirty = true;
            }
          }
        }
        return idx;
      });

      const scrollMode = opts?.scrollMode ?? "edge-nudge";
      if (scrollMode !== "none") {
        requestAnimationFrame(() => scrollSlotIntoRackView(idx, scrollMode));
      }
      wakePhysicsRef.current?.();
    },
    [filteredRack, scrollSlotIntoRackView]
  );

  // Event-driven damped-spring physics loop (auto-sleeps at 0% CPU/GPU as soon as garments settle)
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
        dirty: true,
      });
    }
    for (let i = 0; i < count; i++) {
      ph.bodies[i].dirty = true;
    }

    const g = geomRef.current;
    if (ph.spotPx === 0 && g.slotWidths[safeIdx]) {
      ph.spotPx =
        (g.slotLefts[safeIdx] ?? 0) +
        (g.slotWidths[safeIdx] ?? 148) / 2 -
        g.scrollLeft;
    }

    let rafId = 0;
    let running = false;
    let lastTime = 0;

    const tick = (now: number) => {
      const dt =
        lastTime > 0
          ? Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000))
          : 0.016;
      lastTime = now;

      let anyMoving = false;
      const isDesktop = g.isDesktop;

      for (let i = 0; i < count; i++) {
        const b = ph.bodies[i];
        const isAct = i === safeIdx;
        const dist = i - safeIdx;
        const restAngle = isAct ? 0 : i % 2 === 0 ? -0.35 : 0.35;
        const targetLift = isAct ? 1 : 0;
        const targetShift =
          !isDesktop || dist === 0
            ? 0
            : dist < 0
            ? Math.max(-20, -16 / Math.abs(dist))
            : Math.min(20, 16 / Math.abs(dist));

        if (reducedMotion) {
          b.angle = restAngle;
          b.angVel = 0;
          b.lift = targetLift;
          b.liftVel = 0;
          b.shiftX = 0;
          b.shiftVel = 0;
        } else {
          const item = filteredRack[i];
          const mass = item ? GARMENT_MASS_BY_SKU[item.sku] ?? 1.0 : 1.0;

          const accAng = (116 / mass) * (restAngle - b.angle) - 9.2 * b.angVel;
          b.angVel += accAng * dt;
          b.angle += b.angVel * dt;

          const accLift = 190 * (targetLift - b.lift) - 23 * b.liftVel;
          b.liftVel += accLift * dt;
          b.lift += b.liftVel * dt;

          const accShift = 170 * (targetShift - b.shiftX) - 23 * b.shiftVel;
          b.shiftVel += accShift * dt;
          b.shiftX += b.shiftVel * dt;
        }

        const settled =
          Math.abs(b.angle - restAngle) < 0.015 &&
          Math.abs(b.angVel) < 0.03 &&
          Math.abs(b.lift - targetLift) < 0.003 &&
          Math.abs(b.liftVel) < 0.01 &&
          Math.abs(b.shiftX - targetShift) < 0.08 &&
          Math.abs(b.shiftVel) < 0.08;

        if (!settled) {
          anyMoving = true;
          b.dirty = true;
        } else {
          b.angle = restAngle;
          b.angVel = 0;
          b.lift = targetLift;
          b.liftVel = 0;
          b.shiftX = targetShift;
          b.shiftVel = 0;
        }

        if (b.dirty) {
          const slotEl = slotRefs.current[i];
          const pivotEl = pivotRefs.current[i];
          const shadowEl = shadowRefs.current[i];

          if (slotEl) {
            slotEl.style.transform = `translate3d(${b.shiftX.toFixed(1)}px,0,0)`;
          }
          if (pivotEl) {
            const seatY = -b.lift * 1.2;
            const sc = 0.93 + b.lift * 0.14;
            pivotEl.style.transform = `translate3d(0,${seatY.toFixed(
              2
            )}px,0) rotate(${b.angle.toFixed(2)}deg) scale3d(${sc.toFixed(
              3
            )},${sc.toFixed(3)},1)`;
          }
          if (shadowEl) {
            const shScale = 0.56 + b.lift * 0.44;
            const shOpacity = 0.15 + b.lift * 0.2;
            shadowEl.style.transform = `translate3d(0,0,0) scaleX(${shScale.toFixed(
              2
            )})`;
            shadowEl.style.opacity = shOpacity.toFixed(2);
          }

          if (settled) b.dirty = false;
        }
      }

      // Spotlight + brass rail glider from cached layout coordinates (zero DOM reads)
      const sLeft = g.slotLefts[safeIdx] ?? 0;
      const sWidth = g.slotWidths[safeIdx] ?? 148;
      const rawSpotPx = sLeft + sWidth / 2 - g.scrollLeft;
      const targetSpotPx = Math.max(28, Math.min(g.clientWidth - 28, rawSpotPx));

      if (reducedMotion) {
        ph.spotPx = targetSpotPx;
        ph.spotVel = 0;
      } else {
        const accSpot = 185 * (targetSpotPx - ph.spotPx) - 24 * ph.spotVel;
        ph.spotVel += accSpot * dt;
        ph.spotPx += ph.spotVel * dt;
      }

      const spotSettled =
        Math.abs(targetSpotPx - ph.spotPx) < 0.25 && Math.abs(ph.spotVel) < 0.25;
      if (!spotSettled) {
        anyMoving = true;
      } else {
        ph.spotPx = targetSpotPx;
        ph.spotVel = 0;
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${(
          ph.spotPx - 170
        ).toFixed(1)}px,0,0)`;
      }
      if (gliderRef.current) {
        gliderRef.current.style.transform = `translate3d(${(
          ph.spotPx - 28
        ).toFixed(1)}px,0,0)`;
      }

      if (anyMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
        rafId = 0;
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!running) {
        running = true;
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    wakePhysicsRef.current = wake;
    wake();

    return () => {
      running = false;
      wakePhysicsRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [filteredRack, safeIdx]);

  function handleRailPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const rail = railRowRef.current;
    if (!rail) return;
    dragStateRef.current = {
      pointerDown: true,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      movedPx: 0,
      lastDragX: e.clientX,
    };
  }

  function handleRailPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const ph = physicsRef.current;
    const now = performance.now();
    const dtMs = now - ph.lastPointerTime;
    if (ph.lastPointerTime > 0 && dtMs > 0 && dtMs < 120) {
      ph.cursorVx = (e.clientX - ph.lastPointerX) / dtMs;
    }
    ph.lastPointerX = e.clientX;
    ph.lastPointerTime = now;

    const dg = dragStateRef.current;
    const rail = railRowRef.current;
    if (dg.pointerDown && rail) {
      const dx = e.clientX - dg.startX;
      const stepDx = e.clientX - dg.lastDragX;
      dg.lastDragX = e.clientX;
      dg.movedPx = Math.max(dg.movedPx, Math.abs(dx));

      if (dg.movedPx > 6) {
        if (!isDraggingRail) setIsDraggingRail(true);
        rail.scrollLeft = dg.startScrollLeft - dx;
        const ripple = Math.max(-7, Math.min(7, stepDx * 0.35));
        if (Math.abs(ripple) > 0.2) {
          for (let i = 0; i < ph.bodies.length; i++) {
            ph.bodies[i].angVel += ripple;
            ph.bodies[i].dirty = true;
          }
          wakePhysicsRef.current?.();
        }
      }
    }
  }

  function endRailDrag() {
    if (dragStateRef.current.pointerDown) {
      dragStateRef.current.pointerDown = false;
      setTimeout(() => {
        dragStateRef.current.movedPx = 0;
        setIsDraggingRail(false);
      }, 0);
    }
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
    selectSlot(next, { impulseDir: delta > 0 ? 1 : -1, scrollMode: "center" });
  }

  function slideRackViewport(dir: -1 | 1) {
    const rail = railRowRef.current;
    if (!rail) return;
    const jump = Math.max(260, Math.round(geomRef.current.clientWidth * 0.62));
    rail.scrollBy({ left: dir * jump, behavior: "smooth" });
    const nextIdx = Math.max(
      0,
      Math.min(filteredRack.length - 1, safeIdx + dir * 2)
    );
    selectSlot(nextIdx, { impulseDir: dir, scrollMode: "none" });
  }

  const wished = isInWishlist(activeProduct.id);

  return (
    <section
      aria-label="Habbito New Arrivals Interactive Boutique Garment Rack"
      className="relative overflow-hidden border-b border-[#1f1b16]/8"
    >
      {/* Main Architectural Showroom Backdrop */}
      <div
        className={`relative transition-colors duration-200 ${
          studioDark
            ? "bg-[#161513] text-[#efe9de]"
            : "bg-[#f7f4ee] text-[#1f1b16]"
        }`}
      >
        {/* Subtle Baseboard Molding & Travertine Floor Plinth */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 border-t ${
            studioDark
              ? "border-[#efe9de]/8 bg-[#12110f]"
              : "border-[#1f1b16]/8 bg-[#efe9df]"
          }`}
        />

        <div className="velora-container relative z-10 py-5 sm:py-7">
          {/* Top Showroom Controls Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                {lang === "bn" ? "স্টুডিও গার্মেন্ট র‍্যাক" : "New arrivals studio rack"}
              </h1>
              <span
                className={`font-mono text-xs tabular-nums ${
                  studioDark ? "text-[#aaa398]" : "text-[#7b7266]"
                }`}
              >
                {filteredRack.length} pieces
              </span>
            </div>

            {/* Nested 8px Rack Filter Segmented Control + Lighting Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex flex-wrap items-center gap-1 rounded-lg border p-1 text-xs ${
                  studioDark
                    ? "border-[#efe9de]/10 bg-[#1c1a18]"
                    : "border-[#1f1b16]/10 bg-white"
                }`}
              >
                {(
                  [
                    { id: "all", label: "All drop", count: filterCounts.all },
                    {
                      id: "acid-wash",
                      label: "Acid wash",
                      count: filterCounts["acid-wash"],
                    },
                    { id: "winter", label: "Winter", count: filterCounts.winter },
                    {
                      id: "tops",
                      label: "Tees & shirts",
                      count: filterCounts.tops,
                    },
                  ] as { id: RackFilter; label: string; count: number }[]
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFilter(tab.id);
                        setActiveIndex(0);
                        requestAnimationFrame(() => {
                          if (railRowRef.current) {
                            railRowRef.current.scrollTo({
                              left: 0,
                              behavior: "smooth",
                            });
                          }
                        });
                      }}
                      className={`inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-[#576335] text-[#efe9de]"
                          : studioDark
                          ? "text-[#aaa398] hover:text-[#efe9de]"
                          : "text-[#5e554a] hover:text-[#1f1b16]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? "text-[#efe9de]/80" : "opacity-60"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStudioDark((prev) => !prev)}
                title="Switch studio lighting"
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  studioDark
                    ? "border-[#efe9de]/12 bg-[#1c1a18] text-[#efe9de] hover:border-[#c99a63]/50"
                    : "border-[#1f1b16]/10 bg-white text-[#1f1b16] hover:border-[#576335]"
                }`}
              >
                {studioDark ? (
                  <>
                    <Sun className="h-4 w-4 stroke-[1.5] text-[#c99a63]" />
                    <span className="hidden sm:inline">Stone</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 stroke-[1.5] text-[#5e554a]" />
                    <span className="hidden sm:inline">Obsidian</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Main Interactive Stage: 7/8-Col Freestanding Boutique Stand + 5/4-Col Product Card */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* LEFT / CENTER: FREESTANDING ARCHITECTURAL BOUTIQUE GARMENT RACK */}
            <div className="relative lg:col-span-7 xl:col-span-8">
              <div className="relative z-20 mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <p className={studioDark ? "text-[#aaa398]" : "text-[#5e554a]"}>
                  {lang === "bn"
                    ? "র‍্যাকটি বামে-ডানে স্লাইড করুন বা পোশাকে কার্সর নিয়ে বিস্তারিত দেখুন"
                    : "Slide the rail or hover a garment to inspect"}
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepItem(-1)}
                    aria-label="Previous garment on rail"
                    className={`flex h-7 w-7 items-center justify-center rounded-[6px] border transition-colors duration-150 cursor-pointer ${
                      studioDark
                        ? "border-[#efe9de]/12 bg-[#1c1a18] text-[#efe9de] hover:border-[#c99a63]/50"
                        : "border-[#1f1b16]/10 bg-white text-[#1f1b16] hover:border-[#576335]"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
                  </button>
                  <span className="px-1.5 font-mono text-xs tabular-nums opacity-80">
                    {pad2(safeIdx + 1)} / {pad2(filteredRack.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepItem(1)}
                    aria-label="Next garment on rail"
                    className={`flex h-7 w-7 items-center justify-center rounded-[6px] border transition-colors duration-150 cursor-pointer ${
                      studioDark
                        ? "border-[#efe9de]/12 bg-[#1c1a18] text-[#efe9de] hover:border-[#c99a63]/50"
                        : "border-[#1f1b16]/10 bg-white text-[#1f1b16] hover:border-[#576335]"
                    }`}
                  >
                    <ChevronRight className="h-4 w-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>

              {/* PHYSICAL FREESTANDING BOUTIQUE RACK FRAME */}
              <div className="relative px-2 sm:px-3">
                {/* Quiet Overhead Lighting Cone */}
                <div
                  ref={spotlightRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 left-0 z-0 h-[400px] w-[340px] rounded-full will-change-transform"
                  style={{
                    background: studioDark
                      ? "radial-gradient(circle, rgba(239,233,222,0.06) 0%, transparent 65%)"
                      : "radial-gradient(circle, rgba(255,255,255,0.75) 0%, transparent 65%)",
                  }}
                />

                {/* LEFT & RIGHT VERTICAL GUNMETAL STAND UPRIGHTS + WEIGHTED FLOOR BASES */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1.5 z-10 w-8 sm:left-2.5"
                >
                  <div
                    className="absolute bottom-[10px] left-3 top-[34px] w-[8px] rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #1f211c 0%, #63675d 35%, #272a23 72%, #141612 100%)",
                    }}
                  />
                  <div
                    className="absolute left-[9px] top-[28px] h-[20px] w-[14px] rounded-[3px] border border-[#e5c185]/50"
                    style={{
                      background:
                        "linear-gradient(180deg, #e3be82 0%, #b8894c 48%, #7d5929 100%)",
                    }}
                  />
                  <div className="absolute bottom-[4px] left-0 h-[8px] w-[34px] rounded-full bg-black/30 blur-[2px]" />
                  <div
                    className="absolute bottom-[6px] left-0.5 h-[7px] w-[32px] rounded-full border border-white/15"
                    style={{
                      background:
                        "linear-gradient(180deg, #52564d 0%, #232620 65%, #121410 100%)",
                    }}
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-1.5 z-10 w-8 sm:right-2.5"
                >
                  <div
                    className="absolute bottom-[10px] right-3 top-[34px] w-[8px] rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #1f211c 0%, #63675d 35%, #272a23 72%, #141612 100%)",
                    }}
                  />
                  <div
                    className="absolute right-[9px] top-[28px] h-[20px] w-[14px] rounded-[3px] border border-[#e5c185]/50"
                    style={{
                      background:
                        "linear-gradient(180deg, #e3be82 0%, #b8894c 48%, #7d5929 100%)",
                    }}
                  />
                  <div className="absolute bottom-[4px] right-0 h-[8px] w-[34px] rounded-full bg-black/30 blur-[2px]" />
                  <div
                    className="absolute bottom-[6px] right-0.5 h-[7px] w-[32px] rounded-full border border-white/15"
                    style={{
                      background:
                        "linear-gradient(180deg, #52564d 0%, #232620 65%, #121410 100%)",
                    }}
                  />
                </div>

                {/* HORIZONTAL CYLINDRICAL BRUSHED STEEL CROSSBAR */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-5 right-5 top-[34px] z-20 h-[9px] rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.22)] sm:left-6 sm:right-6"
                  style={{
                    background:
                      "linear-gradient(180deg, #f8fafc 0%, #d4d4d8 28%, #52525b 66%, #1f2023 86%, #a1a1aa 100%)",
                  }}
                >
                  <div
                    ref={gliderRef}
                    className="pointer-events-none absolute -top-[1px] left-0 hidden h-[11px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#e5be8a]/80 to-transparent sm:block will-change-transform"
                  />
                </div>

                {/* Floating Slide Buttons */}
                {canScrollLeft && (
                  <button
                    type="button"
                    onClick={() => slideRackViewport(-1)}
                    aria-label="Slide garment rack left"
                    className={`absolute left-0 top-1/2 z-50 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg border shadow-[0_8px_20px_rgba(0,0,0,0.1)] transition-colors duration-150 cursor-pointer ${
                      studioDark
                        ? "border-[#efe9de]/15 bg-[#1c1a18] text-[#efe9de] hover:bg-[#576335]"
                        : "border-[#1f1b16]/12 bg-white text-[#1f1b16] hover:bg-[#576335] hover:text-[#efe9de]"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
                  </button>
                )}

                {canScrollRight && filteredRack.length > 5 && (
                  <button
                    type="button"
                    onClick={() => slideRackViewport(1)}
                    aria-label="Slide garment rack right"
                    className={`absolute right-0 top-1/2 z-50 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg border shadow-[0_8px_20px_rgba(0,0,0,0.1)] transition-colors duration-150 cursor-pointer ${
                      studioDark
                        ? "border-[#efe9de]/15 bg-[#1c1a18] text-[#efe9de] hover:bg-[#576335]"
                        : "border-[#1f1b16]/12 bg-white text-[#1f1b16] hover:bg-[#576335] hover:text-[#efe9de]"
                    }`}
                  >
                    <ChevronRight className="h-4 w-4 stroke-[1.5]" />
                  </button>
                )}

                {/* SLIDING / DRAGGABLE HANGING GARMENTS VIEWPORT */}
                <div
                  ref={railRowRef}
                  onScroll={handleRailScroll}
                  onPointerDown={handleRailPointerDown}
                  onPointerMove={handleRailPointerMove}
                  onPointerUp={endRailDrag}
                  onPointerCancel={endRailDrag}
                  onPointerLeave={endRailDrag}
                  className={`habbito-rack-scroll relative z-30 mx-3.5 flex items-start overflow-x-auto px-2 pb-4 pt-[26px] sm:mx-4 sm:px-3 ${
                    filteredRack.length <= 5 ? "justify-around" : "justify-start"
                  } ${
                    isDraggingRail
                      ? "cursor-grabbing select-none"
                      : "cursor-grab"
                  }`}
                >
                  {filteredRack.map((item, idx) => {
                    const isActive = idx === safeIdx;
                    const cutout = getCutoutUrl(item);
                    const itemPrice = item.salePriceUsd ?? item.priceUsd;
                    const zOrder = isActive
                      ? 45
                      : Math.max(22, 36 - Math.abs(idx - safeIdx) * 2);

                    return (
                      <div
                        key={item.id}
                        ref={(el) => {
                          slotRefs.current[idx] = el;
                        }}
                        onPointerEnter={(e) => {
                          if (
                            e.pointerType !== "touch" &&
                            !dragStateRef.current.pointerDown
                          ) {
                            selectSlot(idx, { scrollMode: "edge-nudge" });
                          }
                        }}
                        onFocus={() =>
                          selectSlot(idx, { scrollMode: "edge-nudge" })
                        }
                        onClick={() => {
                          if (dragStateRef.current.movedPx > 6) return;
                          selectSlot(idx, { scrollMode: "center" });
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${item.name} (${idx + 1} of ${
                          filteredRack.length
                        })`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectSlot(idx, { scrollMode: "center" });
                          }
                        }}
                        className={`group relative -mx-1.5 flex w-[134px] shrink-0 flex-col items-center focus:outline-none sm:-mx-2 sm:w-[148px] xl:w-[156px] will-change-transform ${
                          isActive
                            ? "opacity-100"
                            : "opacity-92 hover:opacity-100"
                        }`}
                        style={{
                          zIndex: zOrder,
                          transition: "opacity 180ms ease",
                        }}
                      >
                        {/* Woven Hangtag Price Pill Above Rail on Active Garment */}
                        <div
                          className={`pointer-events-none absolute -top-[22px] z-50 flex items-center gap-1 whitespace-nowrap rounded-[6px] border border-[#efe9de]/15 bg-[#161513] px-2 py-0.5 font-mono text-[11px] font-medium text-[#efe9de] tabular-nums transition-[transform,opacity] duration-150 ${
                            isActive
                              ? "translate-y-0 opacity-100"
                              : "translate-y-1 opacity-0"
                          }`}
                        >
                          <span className="text-[#c99a63]">
                            {pad2(idx + 1)}
                          </span>
                          <span>·</span>
                          <span>{formatPrice(itemPrice)}</span>
                        </div>

                        {/* Hook-on-Pipe Contact Highlight */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute top-[7px] z-40 h-[5px] w-[7px] rounded-full transition-opacity duration-150 ${
                            isActive
                              ? "bg-[#f6ddb2] opacity-95"
                              : "bg-white/60 opacity-35"
                          }`}
                        />

                        {/* Swinging Hanger + Garment Silhouette */}
                        <div
                          ref={(el) => {
                            pivotRefs.current[idx] = el;
                          }}
                          className="habbito-hanger-pivot pointer-events-none flex flex-col items-center"
                        >
                          {cutout ? (
                            <img
                              src={cutout}
                              alt={item.name}
                              draggable={false}
                              loading={idx < 6 ? "eager" : "lazy"}
                              decoding="async"
                              className="pointer-events-none h-[232px] w-auto max-w-[196px] object-contain select-none sm:h-[268px] sm:max-w-[224px] xl:h-[292px] xl:max-w-[238px]"
                            />
                          ) : (
                            <div className="pointer-events-none flex flex-col items-center">
                              <svg
                                viewBox="0 0 120 46"
                                className="h-10 w-28 overflow-visible"
                              >
                                <path
                                  d="M57 10 C53 2, 68 0, 68 9 C68 15, 60 16, 60 22 L60 25"
                                  fill="none"
                                  stroke="#d4d4d8"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                />
                                <path
                                  d="M16 42 Q60 18 104 42 L99 45 Q60 25 21 45 Z"
                                  fill="#cfa36e"
                                  stroke="#9a6f3a"
                                  strokeWidth="1.1"
                                />
                              </svg>
                              <div className="-mt-1 h-[190px] w-[138px] overflow-hidden rounded-lg border border-[#c99a63]/40 bg-[#f7f4ee] p-1 shadow-sm sm:h-[224px] sm:w-[156px]">
                                <img
                                  src={item.primaryImage}
                                  alt={item.name}
                                  draggable={false}
                                  className="h-full w-full rounded-[4px] object-cover"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Studio Floor Plinth Ambient Shadow */}
                        <div
                          ref={(el) => {
                            shadowRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          className="pointer-events-none mt-1.5 h-2.5 w-24 rounded-full bg-black/70 blur-[3px] will-change-transform sm:w-32"
                          style={{ opacity: 0.18 }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Boutique Rack Index Scrubber */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {filteredRack.map((item, idx) => {
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={`${pad2(idx + 1)} · ${item.name}`}
                        onClick={() =>
                          selectSlot(idx, { scrollMode: "center" })
                        }
                        aria-label={`Select piece ${idx + 1}: ${item.name}`}
                        className={`h-1.5 rounded-full transition-all duration-150 cursor-pointer ${
                          active
                            ? "w-7 bg-[#576335]"
                            : studioDark
                            ? "w-2 bg-[#efe9de]/20 hover:bg-[#efe9de]/45"
                            : "w-2 bg-[#1f1b16]/18 hover:bg-[#1f1b16]/40"
                        }`}
                      />
                    );
                  })}
                </div>

                <span
                  className={`hidden items-center gap-1.5 text-xs sm:inline-flex ${
                    studioDark ? "text-[#aaa398]" : "text-[#7b7266]"
                  }`}
                >
                  <GripHorizontal className="h-4 w-4 stroke-[1.5]" />
                  <span>
                    {lang === "bn"
                      ? `সব ${filteredRack.length}টি দেখতে ড্র্যাগ করুন`
                      : `Drag rail or select markers (${filteredRack.length})`}
                  </span>
                </span>
              </div>
            </div>

            {/* RIGHT: PERSISTENT GARMENT INSPECTOR CARD (Crisp Cotton / Charcoal Card, Woven Tag Hierarchy) */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div
                className={`relative overflow-hidden rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${
                  studioDark
                    ? "border-[#efe9de]/10 bg-[#1c1a18] text-[#efe9de]"
                    : "border-[#1f1b16]/10 bg-white text-[#1f1b16] shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                }`}
              >
                <div key={activeProduct.id} className="habbito-hud-content">
                  {/* Top Woven Tag Slot + SKU + Utility Icons */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        studioDark ? "text-[#aaa398]" : "text-[#7b7266]"
                      }`}
                    >
                      Piece {pad2(safeIdx + 1)} · {activeProduct.sku}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {to.enableQuickView && (
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(activeProduct)}
                          title="Quick View"
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 cursor-pointer ${
                            studioDark
                              ? "border-[#efe9de]/10 bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                              : "border-[#1f1b16]/10 bg-[#f7f4ee] text-[#5e554a] hover:text-[#1f1b16]"
                          }`}
                        >
                          <Eye className="h-4 w-4 stroke-[1.5]" />
                        </button>
                      )}
                      {to.enableWishlist && (
                        <button
                          type="button"
                          onClick={() => toggleWishlist(activeProduct)}
                          title="Save to Wishlist"
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 cursor-pointer ${
                            wished
                              ? "border-[#576335] bg-[#576335] text-[#efe9de]"
                              : studioDark
                              ? "border-[#efe9de]/10 bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
                              : "border-[#1f1b16]/10 bg-[#f7f4ee] text-[#5e554a] hover:text-[#1f1b16]"
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 stroke-[1.5] ${
                              wished ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Product Title + Secondary On-Model Look Thumbnail */}
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs ${
                          studioDark ? "text-[#aaa398]" : "text-[#7b7266]"
                        }`}
                      >
                        {activeProduct.categoryName}
                      </p>
                      <Link
                        href={`/product/${activeProduct.slug}`}
                        className="mt-1 block text-lg font-medium leading-snug tracking-[-0.01em] transition-colors duration-150 hover:text-[#576335]"
                      >
                        {activeProduct.name}
                      </Link>
                    </div>

                    {activeProduct.secondaryImage && (
                      <Link
                        href={`/product/${activeProduct.slug}`}
                        title="On-model look"
                        className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border ${
                          studioDark ? "border-[#efe9de]/12" : "border-[#1f1b16]/10"
                        }`}
                      >
                        <img
                          src={activeProduct.secondaryImage}
                          alt={`${activeProduct.name} look`}
                          className="h-full w-full object-cover object-top"
                        />
                      </Link>
                    )}
                  </div>

                  <p
                    className={`mt-2.5 line-clamp-2 text-xs leading-relaxed ${
                      studioDark ? "text-[#aaa398]" : "text-[#5e554a]"
                    }`}
                  >
                    {activeProduct.shortDescription}
                  </p>

                  {activeProduct.specs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeProduct.specs.slice(0, 2).map((sp) => (
                        <span
                          key={sp.label}
                          className={`rounded-[6px] border px-2 py-0.5 text-[11px] ${
                            studioDark
                              ? "border-[#efe9de]/10 bg-[#262421] text-[#aaa398]"
                              : "border-[#1f1b16]/8 bg-[#f7f4ee] text-[#5e554a]"
                          }`}
                        >
                          {sp.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price Row */}
                  <div
                    className={`mt-4 flex flex-wrap items-baseline gap-2.5 border-y py-3 ${
                      studioDark ? "border-[#efe9de]/10" : "border-[#1f1b16]/8"
                    }`}
                  >
                    <span className="font-mono text-2xl font-medium tracking-tight tabular-nums">
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount && (
                      <>
                        <span
                          className={`font-mono text-sm line-through tabular-nums ${
                            studioDark ? "text-[#8a847a]" : "text-[#7b7266]"
                          }`}
                        >
                          {formatPrice(activeProduct.priceUsd)}
                        </span>
                        <span className="font-mono text-xs text-[#576335] tabular-nums">
                          Save {formatPrice(savedUsd)}
                        </span>
                      </>
                    )}
                    <span
                      className={`ml-auto text-xs ${
                        activeProduct.stock > 0
                          ? studioDark
                            ? "text-[#4cc38a]"
                            : "text-[#16a34a]"
                          : "text-[#dc2626]"
                      }`}
                    >
                      {activeProduct.stock > 0 ? "In stock · COD" : "Out of stock"}
                    </span>
                  </div>

                  {/* Color Swatches */}
                  {activeProduct.colors.length > 0 && (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs ${
                          studioDark ? "text-[#aaa398]" : "text-[#5e554a]"
                        }`}
                      >
                        Color:{" "}
                        <span
                          className={`font-medium ${
                            studioDark ? "text-[#efe9de]" : "text-[#1f1b16]"
                          }`}
                        >
                          {selectedColor || activeProduct.colors[0].name}
                        </span>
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
                              className={`h-5 w-5 rounded-full border transition-colors duration-150 cursor-pointer ${
                                chosen
                                  ? "ring-2 ring-[#576335] ring-offset-1"
                                  : "opacity-80 hover:opacity-100"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Interactive Size Selector */}
                  {activeProduct.sizes.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span
                          className={
                            studioDark ? "text-[#aaa398]" : "text-[#5e554a]"
                          }
                        >
                          Size
                        </span>
                        <span
                          className={`font-mono text-[11px] ${
                            studioDark ? "text-[#c99a63]" : "text-[#576335]"
                          }`}
                        >
                          {selectedSize}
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
                              className={`min-w-[40px] rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                                chosen
                                  ? "border-[#576335] bg-[#576335] text-[#efe9de]"
                                  : studioDark
                                  ? "border-[#efe9de]/12 bg-[#262421] text-[#efe9de] hover:border-[#efe9de]/30"
                                  : "border-[#1f1b16]/12 bg-white text-[#1f1b16] hover:border-[#576335]"
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons (One primary, one quiet secondary) */}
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
                      className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 cursor-pointer ${
                        studioDark
                          ? "bg-[#efe9de] text-[#161513] hover:bg-[#576335] hover:text-[#efe9de]"
                          : "bg-[#161513] text-[#efe9de] hover:bg-[#576335]"
                      }`}
                    >
                      <span>Add to bag</span>
                      <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                    </button>

                    <Link
                      href={`/product/${activeProduct.slug}`}
                      className={`inline-flex h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors duration-150 ${
                        studioDark
                          ? "border-[#efe9de]/14 bg-[#262421] text-[#efe9de] hover:border-[#efe9de]/30"
                          : "border-[#1f1b16]/12 bg-white text-[#1f1b16] hover:bg-[#f7f4ee]"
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
    </section>
  );
}
