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
    views: "196K Views",
    title: "Contrast & Stone Acid Wash Hoodie Craft",
    caption: "Industrial JACK seam stitching & heavy brushed fleece inspection",
    imageUrl: "/images/habbito/editorial/atelier-craft.jpg",
    productSku: "HBT-WD-005",
    fallbackHref: "/product/contrast-stone-acid-wash-hoodie-charcoal",
  },
  {
    id: "reel-2",
    tag: "#TogetherInPeace",
    views: "95K Views",
    title: "Unisex Couple Acid Wash Campaign",
    caption: "Front-and-back oversized drape styled with baggy sweatpants",
    imageUrl: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
    productSku: "HBT-AW-003",
    fallbackHref: "/product/together-in-peace-acid-wash-oversize-tee",
  },
  {
    id: "reel-3",
    tag: "#PiphenLine",
    views: "73K Views",
    title: "Piphen Imported Terry Baggy Fit Check",
    caption: "Breathable French terry with curved contrast side panels",
    imageUrl: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
    productSku: "HBT-PP-008",
    fallbackHref: "/product/habbito-piphen-contrast-baggy-sweatpants",
  },
  {
    id: "reel-4",
    tag: "#Combo100",
    views: "64K Views",
    title: "New Season Full-Fit Streetwear Duo",
    caption: "Signature Habbito brush-script tee + Piphen sweatpants bundle",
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
        views: "Studio CMS",
        title: g.caption,
        caption: "Curated directly from Habbito Gallery CMS",
        imageUrl: g.imageUrl,
        productSku: "",
        fallbackHref: g.linkUrl || "/galleries",
      })),
  ].slice(0, 4);

  return (
    <section className="py-16 bg-[#f7f5f0] border-t border-[#e5dfd2]">
      <div className="velora-container space-y-16">
        {/* PART A: BEHIND THE HABIT — VERTICAL REELS & MOTION LOOKBOOK */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
                <span className="h-px w-6 bg-[#c99a63]" />
                <span>04 // SOCIAL MOTION &amp; REELS</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
                AS SEEN ON{" "}
                <span className="text-[#576335]">@HABBITOCLOTHING</span>
              </h2>
              <p className="mt-1 text-xs text-[#62635c] sm:text-sm">
                Behind-the-craft studio reels &amp; real campaign looks loved by
                12,000+ followers across Bangladesh.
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d5cebf] bg-white px-4 py-2 text-xs font-bold text-[#181a15] transition hover:border-[#576335] hover:text-[#576335]"
              >
                <span>Facebook · 12K+</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={
                  settings.socialLinks?.instagram ||
                  "https://www.instagram.com/habbito__"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d5cebf] bg-white px-4 py-2 text-xs font-bold text-[#181a15] transition hover:border-[#576335] hover:text-[#576335]"
              >
                <span>@habbito__</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* 4 Vertical 9:16 Cinema Cards */}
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
                  className="group relative aspect-[9/14] overflow-hidden rounded-2xl border border-[#ded8ca] bg-[#181a15] shadow-md transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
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
                      className="habbito-reel-motion h-full w-full object-cover transition duration-700"
                    />
                  </button>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11130e]/95 via-[#181a15]/30 to-[#181a15]/30"
                  />

                  {/* Top Reel Pill & Views */}
                  <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#181a15]/80 px-2.5 py-1 font-bold text-[#c99a63] backdrop-blur-md">
                      <Play className="h-3 w-3 fill-current" />
                      {reel.tag}
                    </span>
                    <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                      {reel.views}
                    </span>
                  </div>

                  {/* Bottom Caption & Shop Tag */}
                  <div className="absolute inset-x-4 bottom-4 z-10 space-y-3">
                    <div>
                      <h3 className="text-base font-extrabold leading-snug text-white">
                        {reel.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#d0cbc0]">
                        {reel.caption}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={
                          linkedProduct
                            ? `/product/${linkedProduct.slug}`
                            : reel.fallbackHref
                        }
                        className="flex flex-1 items-center justify-between rounded-xl border border-[#c99a63]/45 bg-[#181a15]/90 px-3 py-2 text-xs font-bold text-[#e6dfd3] backdrop-blur-md transition hover:bg-[#576335]"
                      >
                        <span>Shop Look</span>
                        <span className="font-mono text-[#c99a63]">
                          {price !== null ? formatPrice(price) : "Explore →"}
                        </span>
                      </Link>

                      {linkedProduct && (
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(linkedProduct)}
                          title="Quick Inspect"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white backdrop-blur-md transition hover:bg-[#c99a63] hover:text-[#181a15] cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART B: BAHADDARHAT FLAGSHIP OUTLET 01 & MESSENGER CONCIERGE */}
        <div className="overflow-hidden rounded-3xl border border-[#d8d0c0] bg-[#181a15] text-[#f5f2ea] shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#c99a63]/50 bg-[#23271d] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#c99a63]">
                  <span>FLAGSHIP SHOWROOM · OUTLET 01</span>
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  VISIT HABBITO IN BAHADDARHAT, CHATTOGRAM
                </h2>

                <p className="max-w-xl text-xs leading-relaxed text-[#beb9ac] sm:text-sm">
                  Experience our stone acid-wash textures, heavy winter fleece,
                  and imported terry fits in person—or place your order online
                  and select{" "}
                  <strong className="text-[#e6dfd3]">
                    Free Same-Day In-Store Pickup
                  </strong>{" "}
                  at checkout.
                </p>

                <div className="grid grid-cols-1 gap-3 pt-2 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#2d3225] bg-[#20241b] p-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c99a63]" />
                    <div>
                      <div className="font-bold text-white">Location</div>
                      <div className="mt-0.5 text-[#b8b3a6]">
                        Khaja Road, Khorompara Mor, Bahaddarhat (4212),
                        Chattogram
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl border border-[#2d3225] bg-[#20241b] p-3.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#c99a63]" />
                    <div>
                      <div className="font-bold text-white">Showroom Hours</div>
                      <div className="mt-0.5 text-[#b8b3a6]">
                        Open Daily · 10:30 AM – 11:00 PM
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#2b3023]">
                <Link
                  href="/store-locator"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#576335] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#e6dfd3] transition hover:bg-[#677540]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#c99a63]" />
                  <span>Outlet Directions</span>
                </Link>

                <a
                  href="https://m.me/habbitoclothing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#c99a63]/55 bg-[#22261c] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#e6dfd3] transition hover:border-[#c99a63]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#c99a63]" />
                  <span>Order via Messenger</span>
                </a>

                <a
                  href={`tel:${settings.hotline}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#c99a63] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{settings.hotline}</span>
                </a>
              </div>
            </div>

            {/* Right Editorial Showroom Image */}
            <div className="relative min-h-[260px] lg:col-span-5">
              <img
                src="/images/habbito/editorial/hero-modern-minimalist.jpg"
                alt="Habbito Bahaddarhat Flagship Outlet"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181a15] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#181a15] lg:via-transparent" />
            </div>
          </div>
        </div>
      </div>
      {activeReel &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setActiveReel(null)}
          >
            <div
              className="relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#c99a63]/40 bg-[#181a15] text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#576335] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={activeReel.imageUrl}
                alt={activeReel.title}
                className="max-h-[46vh] w-full object-cover"
              />
              <div className="space-y-3 p-5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#c99a63]">
                  {activeReel.tag}
                </span>
                <h3 className="text-lg font-extrabold">{activeReel.title}</h3>
                <p className="text-xs text-[#b8b3a6]">{activeReel.caption}</p>
                <div className="flex gap-2.5 pt-2">
                  <Link
                    href={activeReel.href}
                    onClick={() => setActiveReel(null)}
                    className="flex-1 rounded-xl bg-[#576335] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-[#c99a63] hover:text-[#181a15]"
                  >
                    Shop Featured Piece →
                  </Link>
                  {activeReel.product && (
                    <button
                      type="button"
                      onClick={() => {
                        const p = activeReel.product;
                        setActiveReel(null);
                        if (p) setQuickViewProduct(p);
                      }}
                      className="rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
                    >
                      Quick View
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
