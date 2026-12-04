"use client";

import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Clock,
  Eye,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  linkUrl: string;
}

interface ReelCardDef {
  id: string;
  tag: string;
  views: string;
  title: string;
  caption: string;
  imageUrl: string;
  productSku: string;
  fallbackHref: string;
}

const REEL_CARDS: ReelCardDef[] = [
  {
    id: "reel-1",
    tag: "#WinterDrop",
    views: "196K views",
    title: "Contrast & Stone Acid Wash Hoodie Craft",
    caption: "Industrial JACK seam stitching & heavy brushed fleece inspection",
    imageUrl: "/images/habbito/editorial/atelier-craft.jpg",
    productSku: "HBT-WD-005",
    fallbackHref: "/product/contrast-stone-acid-wash-hoodie-charcoal",
  },
  {
    id: "reel-2",
    tag: "#TogetherInPeace",
    views: "95K views",
    title: "Unisex Couple Acid Wash Campaign",
    caption: "Front-and-back oversized drape styled with baggy sweatpants",
    imageUrl: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
    productSku: "HBT-AW-003",
    fallbackHref: "/product/together-in-peace-acid-wash-oversize-tee",
  },
  {
    id: "reel-3",
    tag: "#PiphenLine",
    views: "73K views",
    title: "Piphen Imported Terry Baggy Fit Check",
    caption: "Breathable French terry with curved contrast side panels",
    imageUrl: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
    productSku: "HBT-PP-008",
    fallbackHref: "/product/habbito-piphen-contrast-baggy-sweatpants",
  },
  {
    id: "reel-4",
    tag: "#Combo100",
    views: "64K views",
    title: "New Season Full-Fit Streetwear Duo",
    caption: "Signature Habbito brush-script tee & Piphen sweatpants bundle",
    imageUrl: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
    productSku: "HBT-CB-015",
    fallbackHref: "/product/habbito-full-fit-combo-tee-and-piphen-sweatpants",
  },
];

export function ReelsAndShowroomSection({
  products,
  gallery = [],
}: {
  products: ProductDTO[];
  gallery?: GalleryItem[];
}) {
  const { settings, formatPrice, setQuickViewProduct } = useStore();
  const [activeReel, setActiveReel] = useState<{
    title: string;
    caption: string;
    tag: string;
    imageUrl: string;
    href: string;
    product: ProductDTO | null;
  } | null>(null);

  const cards = [
    ...REEL_CARDS,
    ...gallery
      .filter((g) => !REEL_CARDS.some((r) => r.imageUrl === g.imageUrl))
      .slice(0, 2)
      .map((g, idx) => ({
        id: `gal-${g.id}`,
        tag: `#Lookbook0${idx + 1}`,
        views: "Studio",
        title: g.caption,
        caption: "From Habbito Gallery",
        imageUrl: g.imageUrl,
        productSku: "",
        fallbackHref: g.linkUrl || "/galleries",
      })),
  ].slice(0, 4);

  return (
    <section className="border-t border-[#1f1b16]/8 bg-[#f7f4ee] py-16">
      <div className="velora-container space-y-16">
        {/* PART A: STUDIO REELS & CAMPAIGN LOOKS */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#576335]">Lookbook</p>
              <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
                As seen on @habbitoclothing
              </h2>
              <p className="mt-1 text-sm text-[#5e554a]">
                Studio reels and campaign looks shared with our 12K+ followers across Bangladesh
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={
                  settings.socialLinks?.facebook ||
                  "https://www.facebook.com/habbitoclothing/"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1f1b16]/12 bg-white px-3.5 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
              >
                <span>Facebook · 12K+</span>
                <ArrowUpRight className="h-4 w-4 stroke-[1.5] text-[#5e554a]" />
              </a>
              <a
                href={
                  settings.socialLinks?.instagram ||
                  "https://www.instagram.com/habbito__"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1f1b16]/12 bg-white px-3.5 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df]"
              >
                <span>@habbito__</span>
                <ArrowUpRight className="h-4 w-4 stroke-[1.5] text-[#5e554a]" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((reel) => {
              const linkedProduct =
                (reel.productSku
                  ? products.find((p) => p.sku === reel.productSku)
                  : null) || null;
              const price = linkedProduct
                ? linkedProduct.salePriceUsd ?? linkedProduct.priceUsd
                : null;
              const targetHref = linkedProduct
                ? `/product/${linkedProduct.slug}`
                : reel.fallbackHref;

              return (
                <div
                  key={reel.id}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-[#161513]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveReel({
                        title: reel.title,
                        caption: reel.caption,
                        tag: reel.tag,
                        imageUrl: reel.imageUrl,
                        href: targetHref,
                        product: linkedProduct,
                      })
                    }
                    className="block h-full w-full cursor-pointer text-left"
                    aria-label={`Preview ${reel.title}`}
                  >
                    <img
                      src={reel.imageUrl}
                      alt={reel.title}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12110f]/95 via-[#161513]/25 to-[#161513]/25"
                  />

                  <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#161513]/85 px-2 py-1 font-medium text-[#c99a63]">
                      <Play className="h-3.5 w-3.5 stroke-[1.5]" />
                      {reel.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[#efe9de]/90 tabular-nums">
                      {reel.views}
                    </span>
                  </div>

                  <div className="absolute inset-x-4 bottom-4 z-10 space-y-3">
                    <div>
                      <h3 className="text-sm font-medium leading-snug text-[#efe9de]">
                        {reel.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#aaa398]">
                        {reel.caption}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={targetHref}
                        className="flex h-9 flex-1 items-center justify-between rounded-lg border border-[#efe9de]/15 bg-[#161513]/90 px-3 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#576335]"
                      >
                        <span>Shop look</span>
                        <span className="font-mono text-[#c99a63] tabular-nums">
                          {price !== null ? formatPrice(price) : "View"}
                        </span>
                      </Link>

                      {linkedProduct && (
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(linkedProduct)}
                          title="Quick view"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#efe9de]/15 bg-[#161513]/90 text-[#efe9de] transition-colors duration-150 hover:bg-[#576335] cursor-pointer"
                        >
                          <Eye className="h-4 w-4 stroke-[1.5]" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART B: BAHADDARHAT FLAGSHIP OUTLET 01 */}
        <div className="overflow-hidden rounded-2xl border border-[#1f1b16]/12 bg-[#161513] text-[#efe9de]">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div className="space-y-4">
                <p className="text-xs font-medium text-[#c99a63]">
                  Flagship Showroom · Outlet 01
                </p>

                <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#efe9de] sm:text-3xl">
                  Visit Habbito in Bahaddarhat, Chattogram
                </h2>

                <p className="max-w-xl text-sm leading-relaxed text-[#aaa398]">
                  Inspect our stone acid-wash cotton weight, contrast fleece, and Piphen terry fits in person, or select{" "}
                  <span className="font-medium text-[#efe9de]">
                    Free same-day in-store pickup
                  </span>{" "}
                  at checkout.
                </p>

                <div className="grid grid-cols-1 gap-3 pt-2 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#efe9de]/10 bg-[#1c1a18] p-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#aaa398]" />
                    <div>
                      <div className="font-medium text-[#efe9de]">Location</div>
                      <div className="mt-0.5 text-[#aaa398]">
                        Khaja Road, Khorompara Mor, Bahaddarhat (4212),
                        Chattogram
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl border border-[#efe9de]/10 bg-[#1c1a18] p-4">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#aaa398]" />
                    <div>
                      <div className="font-medium text-[#efe9de]">
                        Showroom hours
                      </div>
                      <div className="mt-0.5 font-mono text-[#aaa398] tabular-nums">
                        Daily · 10:30 AM – 11:00 PM
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#efe9de]/8 pt-5">
                <Link
                  href="/store-locator"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#576335] px-4 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#677540]"
                >
                  <MapPin className="h-4 w-4 stroke-[1.5]" />
                  <span>Outlet directions</span>
                </Link>

                <a
                  href="https://m.me/habbitoclothing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#efe9de]/15 bg-[#1c1a18] px-4 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:border-[#c99a63]/50"
                >
                  <MessageCircle className="h-4 w-4 stroke-[1.5]" />
                  <span>Order via Messenger</span>
                </a>

                <a
                  href={`tel:${settings.hotline}`}
                  className="inline-flex h-10 items-center gap-2 px-3 font-mono text-xs text-[#c99a63] tabular-nums hover:underline"
                >
                  <Phone className="h-4 w-4 stroke-[1.5]" />
                  <span>{settings.hotline}</span>
                </a>
              </div>
            </div>

            {/* Cleanly Framed Editorial Showroom Photo (Zero Jarring Vertical Gradient Seam) */}
            <div className="p-4 sm:p-6 lg:col-span-5">
              <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-[#efe9de]/10 bg-[#12110f]">
                <img
                  src="/images/habbito/editorial/hero-modern-minimalist.jpg"
                  alt="Habbito Bahaddarhat Flagship Outlet"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {activeReel &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setActiveReel(null)}
          >
            <div
              className="relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#efe9de]/15 bg-[#161513] text-[#efe9de]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-[#161513]/85 text-[#efe9de] hover:bg-[#576335] cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[1.5]" />
              </button>
              <img
                src={activeReel.imageUrl}
                alt={activeReel.title}
                className="max-h-[46vh] w-full object-cover object-top"
              />
              <div className="space-y-3 p-5">
                <span className="font-mono text-xs text-[#c99a63]">
                  {activeReel.tag}
                </span>
                <h3 className="text-base font-medium">{activeReel.title}</h3>
                <p className="text-xs leading-relaxed text-[#aaa398]">
                  {activeReel.caption}
                </p>
                <div className="flex gap-2.5 pt-2">
                  <Link
                    href={activeReel.href}
                    onClick={() => setActiveReel(null)}
                    className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#576335] text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:opacity-90"
                  >
                    Shop featured piece
                  </Link>
                  {activeReel.product && (
                    <button
                      type="button"
                      onClick={() => {
                        const p = activeReel.product;
                        setActiveReel(null);
                        if (p) setQuickViewProduct(p);
                      }}
                      className="h-10 rounded-lg border border-[#efe9de]/15 px-4 text-xs font-medium text-[#efe9de] hover:bg-[#262421] cursor-pointer"
                    >
                      Quick view
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
