"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Minus, Plus, ShoppingCart, Star, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | undefined>();
  const [selectedSize, setSelectedSize] = useState<string | undefined>();
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);

  useEffect(() => {
    if (quickViewProduct) {
      setQty(1);
      setSelectedColor(quickViewProduct.colors[0]?.name);
      setSelectedSize(quickViewProduct.sizes[0]);
      setSelectedAddOns([]);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const addOnExtra = selectedAddOns.reduce((sum, label) => {
    const match = p.addOnOptions.find((o) => o.label === label);
    return sum + (match ? Number(match.extraUsd) || 0 : 0);
  }, 0);
  const effectivePrice = (p.salePriceUsd ?? p.priceUsd) + addOnExtra;
  const wishlisted = isInWishlist(p.id);

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative z-10 grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-xl bg-white shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#040404] shadow transition hover:bg-[var(--primary-color)] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center justify-center bg-[#f6f6f6] p-8">
          <img
            src={p.primaryImage}
            alt={p.name}
            className="max-h-72 w-full object-contain"
          />
        </div>

        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-color)]">
              {p.categoryName}
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#040404]">{p.name}</h2>

            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(p.reviewAvg)
                        ? "fill-amber-400 text-amber-400"
                        : "text-neutral-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#686666]">
                ({p.reviewCount} reviews)
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#040404]">
                {formatPrice(effectivePrice)}
              </span>
              {p.salePriceUsd && p.salePriceUsd < p.priceUsd && (
                <span className="text-base text-[#999999] line-through">
                  {formatPrice(p.priceUsd)}
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#686666]">
              {p.shortDescription}
            </p>

            {/* Colors */}
            {p.colors.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-[#040404]">
                  Color: <span className="font-normal">{selectedColor}</span>
                </p>
                <div className="mt-2 flex items-center gap-2">
                  {p.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        selectedColor === c.name
                          ? "scale-110 border-[#040404]"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {p.sizes.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-[#040404]">
                  Option / Size
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`rounded border px-3 py-1 text-xs font-medium transition ${
                        selectedSize === s
                          ? "border-[#040404] bg-[#040404] text-white"
                          : "border-[#e7e7e7] text-[#040404] hover:border-[#040404]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add-Ons */}
            {p.addOnOptions.length > 0 && (
              <div className="mt-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase text-[#040404]">
                  Optional Add-Ons
                </p>
                {p.addOnOptions.map((opt) => {
                  const active = selectedAddOns.includes(opt.label);
                  return (
                    <label
                      key={opt.label}
                      className="flex cursor-pointer items-center justify-between rounded border border-[#e7e7e7] px-2.5 py-1.5 text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() =>
                            setSelectedAddOns((prev) =>
                              prev.includes(opt.label)
                                ? prev.filter((x) => x !== opt.label)
                                : [...prev, opt.label]
                            )
                          }
                          className="accent-[var(--primary-color)]"
                        />
                        {opt.label}
                      </span>
                      <span className="font-semibold text-[var(--primary-color)]">
                        +{formatPrice(opt.extraUsd)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3 border-t border-[#e7e7e7] pt-5">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-md border border-[#e7e7e7]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 text-[#686666] hover:text-[#040404]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(p.stock || 1, q + 1))}
                  className="px-3 text-[#686666] hover:text-[#040404]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                disabled={p.stock <= 0}
                onClick={() => {
                  addToCart(p, qty, {
                    color: selectedColor,
                    size: selectedSize,
                    addOns: selectedAddOns,
                  });
                  setQuickViewProduct(null);
                }}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[var(--primary-color)] px-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:bg-neutral-300"
              >
                <ShoppingCart className="h-4 w-4" />
                Add To Cart
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(p)}
                className={`flex h-11 w-11 items-center justify-center rounded-md border transition ${
                  wishlisted
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                    : "border-[#e7e7e7] text-[#040404] hover:border-[var(--primary-color)]"
                }`}
              >
                <Heart className="h-4 w-4" />
              </button>
            </div>
            <Link
              href={`/product/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold text-[#686666] underline underline-offset-4 hover:text-[#040404]"
            >
              View Full Product Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
