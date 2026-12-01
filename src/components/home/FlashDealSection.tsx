"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Flame } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

interface FlashDealData {
  id: string;
  title: string;
  subtitle: string | null;
  endsAt: string;
  items: {
    id: string;
    dealPriceUsd: number;
    totalQuantity: number;
    soldCount: number;
    product: ProductDTO;
  }[];
}

export function FlashDealSection({ flashSale }: { flashSale: FlashDealData }) {
  const { formatPrice, addToCart } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("L");
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    function updateTimer() {
      const diff = Math.max(
        0,
        new Date(flashSale.endsAt).getTime() - Date.now()
      );
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [flashSale.endsAt]);

  const item = flashSale.items[activeIdx] ?? flashSale.items[0];
  if (!item) return null;

  const product = item.product;
  const soldPct = Math.min(
    100,
    Math.round((item.soldCount / Math.max(1, item.totalQuantity)) * 100)
  );

  return (
    <section className="py-12 bg-[#faf8f4]">
      <div className="velora-container">
        <div className="overflow-hidden rounded-3xl border border-[#ded8ca] bg-gradient-to-br from-[#f3efe6] via-[#ebe4d6] to-[#e3dac9] px-6 py-10 shadow-sm sm:px-10 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Visual Showcase */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative flex aspect-square w-full max-w-[350px] items-center justify-center overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-5 shadow-md">
                <img
                  src={product.primaryImage}
                  alt={product.name}
                  className="h-full w-full rounded-xl object-cover"
                />
                <div className="absolute right-4 top-4 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-[#c99a63] bg-[#181a15] text-center text-[#e6dfd3] shadow-xl">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#c99a63]">
                    Drop Price
                  </span>
                  <span className="text-sm font-extrabold tabular-nums">
                    {formatPrice(item.dealPriceUsd)}
                  </span>
                </div>
              </div>

              {flashSale.items.length > 1 && (
                <div className="mt-3 flex items-center gap-2">
                  {flashSale.items.map((it, idx) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                        idx === activeIdx
                          ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                          : "border-[#cfc7b6] bg-white/80 text-[#181a15]"
                      }`}
                    >
                      Drop 0{idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Countdown & Instant Claim */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#576335] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#e6dfd3]">
                <Flame className="h-3.5 w-3.5 text-[#c99a63]" />
                <span>{flashSale.title}</span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-[#181a15] sm:text-3xl">
                <Link
                  href={`/product/${product.slug}`}
                  className="transition hover:text-[#576335]"
                >
                  {product.name}
                </Link>
              </h2>

              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#5c5d55] sm:text-sm">
                {flashSale.subtitle || product.shortDescription}
              </p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[#181a15] tabular-nums">
                  {formatPrice(item.dealPriceUsd)}
                </span>
                <span className="text-base font-medium text-[#85867e] line-through tabular-nums">
                  {formatPrice(product.priceUsd)}
                </span>
              </div>

              {/* Limited Batch Bar */}
              <div className="mt-5 max-w-md">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#5c5d55]">
                  <span>Limited Drop Batch</span>
                  <span>
                    Claimed:{" "}
                    <strong className="text-[#181a15]">
                      {item.soldCount}/{item.totalQuantity}
                    </strong>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#576335] to-[#c99a63]"
                    style={{ width: `${soldPct}%` }}
                  />
                </div>
              </div>

              {/* Size + Countdown + CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  {[
                    { label: "Days", value: timeLeft.days },
                    { label: "Hours", value: timeLeft.hours },
                    { label: "Mins", value: timeLeft.minutes },
                    { label: "Secs", value: timeLeft.seconds },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="flex h-16 w-16 flex-col items-center justify-center rounded-xl border border-white bg-white/90 shadow-xs"
                    >
                      <span className="font-mono text-lg font-extrabold text-[#181a15] tabular-nums">
                        {String(box.value).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#686a61]">
                        {box.label}
                      </span>
                    </div>
                  ))}
                </div>

                {product.sizes.length > 0 && (
                  <div className="flex items-center gap-1">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`h-9 min-w-[36px] rounded-lg border px-2 text-xs font-bold transition cursor-pointer ${
                          selectedSize === sz
                            ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                            : "border-[#d4cdbd] bg-white text-[#181a15]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    addToCart(product, 1, {
                      size: selectedSize,
                      color: product.colors[0]?.name,
                      openDrawer: true,
                    })
                  }
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#181a15] px-6 text-xs font-bold uppercase tracking-wider text-[#e6dfd3] shadow-md transition hover:bg-[#576335] cursor-pointer"
                >
                  <span>Reserve ({selectedSize})</span>
                  <ArrowRight className="h-4 w-4 text-[#c99a63]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
