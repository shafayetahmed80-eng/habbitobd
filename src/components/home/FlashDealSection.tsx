"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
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
    <section className="bg-[#faf8f4] py-16">
      <div className="velora-container">
        <div className="rounded-2xl border border-[#1f1b16]/10 bg-[#f7f4ee] px-6 py-10 sm:px-10 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Visual Showcase */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="aspect-square w-full max-w-[340px] overflow-hidden rounded-xl border border-[#1f1b16]/8 bg-white p-4">
                <img
                  src={product.primaryImage}
                  alt={product.name}
                  className="h-full w-full rounded-lg object-cover object-top"
                />
              </div>

              {flashSale.items.length > 1 && (
                <div className="mt-4 inline-flex items-center gap-1 rounded-lg border border-[#1f1b16]/10 bg-white p-1">
                  {flashSale.items.map((it, idx) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`h-8 rounded-[6px] px-3 font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        idx === activeIdx
                          ? "bg-[#576335] text-[#efe9de]"
                          : "text-[#5e554a] hover:text-[#1f1b16]"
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
              <p className="text-xs font-medium text-[#576335]">
                {flashSale.title}
              </p>

              <h2 className="mt-2 text-2xl font-medium leading-tight tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
                <Link
                  href={`/product/${product.slug}`}
                  className="transition-colors duration-150 hover:text-[#576335]"
                >
                  {product.name}
                </Link>
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5e554a]">
                {flashSale.subtitle || product.shortDescription}
              </p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-3xl font-medium text-[#1f1b16] tabular-nums">
                  {formatPrice(item.dealPriceUsd)}
                </span>
                <span className="font-mono text-base text-[#7b7266] line-through tabular-nums">
                  {formatPrice(product.priceUsd)}
                </span>
              </div>

              {/* Limited Batch Bar */}
              <div className="mt-5 max-w-md">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#5e554a]">
                  <span>Limited batch</span>
                  <span className="font-mono tabular-nums text-[#1f1b16]">
                    {item.soldCount}/{item.totalQuantity} claimed
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1f1b16]/10">
                  <div
                    className="h-full rounded-full bg-[#576335]"
                    style={{ width: `${soldPct}%` }}
                  />
                </div>
              </div>

              {/* Countdown + Size + CTA */}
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
                      className="flex h-16 w-16 flex-col items-center justify-center rounded-xl border border-[#1f1b16]/10 bg-white"
                    >
                      <span className="font-mono text-lg font-medium text-[#1f1b16] tabular-nums">
                        {String(box.value).padStart(2, "0")}
                      </span>
                      <span className="text-[11px] text-[#7b7266]">
                        {box.label}
                      </span>
                    </div>
                  ))}
                </div>

                {product.sizes.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`h-10 min-w-[40px] rounded-lg border px-2.5 font-mono text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          selectedSize === sz
                            ? "border-[#576335] bg-[#576335] text-[#efe9de]"
                            : "border-[#1f1b16]/12 bg-white text-[#1f1b16] hover:border-[#576335]"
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
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#161513] px-5 text-sm font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#576335] cursor-pointer"
                >
                  <span>Reserve {selectedSize}</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
