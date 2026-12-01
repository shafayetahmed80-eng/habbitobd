"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeftRight, Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

export function ProductCard({
  product,
  layout = "grid",
}: {
  product: ProductDTO;
  layout?: "grid" | "list";
}) {
  const {
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    setQuickViewProduct,
    settings,
    t,
  } = useStore();
  const to = settings.themeOptions;
  const [activeColorIdx, setActiveColorIdx] = useState(0);

  const selectedColorObj = product.colors[activeColorIdx] ?? product.colors[0];
  const displayPrimaryImage =
    activeColorIdx > 0 && product.galleryImages[activeColorIdx]
      ? product.galleryImages[activeColorIdx]
      : activeColorIdx > 0 && product.secondaryImage?.trim()
      ? product.secondaryImage
      : product.primaryImage;

  const effectivePrice = product.salePriceUsd ?? product.priceUsd;
  const discountPct =
    product.salePriceUsd && product.salePriceUsd < product.priceUsd
      ? Math.round(
          ((product.priceUsd - product.salePriceUsd) / product.priceUsd) * 100
        )
      : 0;

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  if (layout === "list") {
    return (
      <div className="group flex flex-col gap-5 rounded-xl border border-[#e7e7e7] bg-white p-4 transition hover:shadow-md sm:flex-row">
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-square w-full shrink-0 overflow-hidden rounded-lg bg-[#f5f2eb] sm:w-52"
        >
          <img
            src={product.primaryImage}
            alt={product.name}
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          />
          {discountPct > 0 && (
            <span className="absolute left-3 top-3 rounded bg-[#328f0a] px-2 py-0.5 text-[11px] font-semibold text-white">
              -{discountPct}%
            </span>
          )}
        </Link>
        <div className="flex flex-1 flex-col justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#686666]">
              {product.categoryName}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#040404] hover:text-[var(--primary-color)]">
              <Link href={`/product/${product.slug}`}>{product.name}</Link>
            </h3>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#686666]">
              <div className="flex items-center text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(product.reviewAvg)
                        ? "fill-amber-400 text-amber-400"
                        : "text-neutral-300"
                    }`}
                  />
                ))}
              </div>
              <span>({product.reviewCount})</span>
            </div>
            <p className="mt-2.5 line-clamp-2 text-sm text-[#686666]">
              {product.shortDescription}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-bold text-[#040404]">
                {formatPrice(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="text-sm text-[#999999] line-through">
                  {formatPrice(product.priceUsd)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {to.enableQuickView && (
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(product)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-[#e7e7e7] text-[#040404] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  title="Quick View"
                >
                  <Eye className="h-4 w-4" />
                </button>
              )}
              {to.enableWishlist && (
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`flex h-10 w-10 items-center justify-center rounded-md border transition ${
                    wishlisted
                      ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                      : "border-[#e7e7e7] text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  }`}
                  title="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, 1)}
                className="inline-flex items-center gap-2 rounded-md bg-[#040404] px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-[var(--primary-color)] disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-card group flex flex-col">
      <div className="product-card-thumb relative mb-3.5 aspect-[1/1.12] overflow-hidden rounded-xl border border-[#ece7dc] bg-[#f5f2eb]">
        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1">
          {product.stock <= 0 ? (
            <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              Out of stock
            </span>
          ) : (
            <>
              {product.isHot && (
                <span className="rounded bg-[var(--primary-color)] px-2 py-0.5 text-[11px] font-semibold text-white">
                  Hot
                </span>
              )}
              {!product.isHot && product.badgeText && (
                <span className="rounded bg-[#040404] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {product.badgeText}
                </span>
              )}
              {discountPct > 0 && (
                <span className="rounded bg-[#328f0a] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {discountPct}% off
                </span>
              )}
            </>
          )}
        </div>

        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={displayPrimaryImage}
            alt={product.name}
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
          />
          {activeColorIdx === 0 && product.secondaryImage?.trim() ? (
            <img
              src={product.secondaryImage}
              alt={`${product.name} alternate`}
              className="product-img-secondary absolute inset-0 h-full w-full bg-[#f5f2eb] object-cover object-top opacity-0 transition duration-500"
            />
          ) : null}
        </Link>

        {/* Quick Size Hover Strip */}
        {product.stock > 0 && product.sizes.length > 0 && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 flex translate-y-2 items-center justify-center gap-1 rounded-lg bg-[#181a15]/88 px-2 py-1.5 opacity-0 backdrop-blur-md transition duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
            <span className="mr-1 hidden text-[9px] font-bold uppercase tracking-wider text-[#c99a63] sm:inline">
              Quick Add:
            </span>
            {product.sizes.slice(0, 4).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  addToCart(product, 1, {
                    size: sz,
                    color: selectedColorObj?.name,
                  })
                }
                title={`Quick add size ${sz}`}
                className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#e6dfd3] transition hover:border-[#c99a63] hover:bg-[#576335] cursor-pointer"
              >
                {sz}
              </button>
            ))}
          </div>
        )}

        {/* Floating Action Bar */}
        {(to.enableCompare || to.enableQuickView || to.enableWishlist) && (
          <div className="product-action-bar absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center gap-2 px-2">
            {to.enableCompare && (
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                title="Add to compare"
                className={`flex h-10 w-10 items-center justify-center rounded-md shadow-md transition ${
                  compared
                    ? "bg-[var(--primary-color)] text-white"
                    : "bg-white text-[#040404] hover:bg-[var(--primary-color)] hover:text-white"
                }`}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            )}
            {to.enableQuickView && (
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                title="Quick View"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-[#040404] shadow-md transition hover:bg-[var(--primary-color)] hover:text-white"
              >
                <Eye className="h-4 w-4" />
              </button>
            )}
            {to.enableWishlist && (
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                title="Add to wishlist"
                className={`flex h-10 w-10 items-center justify-center rounded-md shadow-md transition ${
                  wishlisted
                    ? "bg-[var(--primary-color)] text-white"
                    : "bg-white text-[#040404] hover:bg-[var(--primary-color)] hover:text-white"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col">
        {product.colors.length > 0 && (
          <div className="mb-1.5 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setActiveColorIdx(idx)}
                title={c.name}
                aria-label={`Select color ${c.name}`}
                className={`h-3.5 w-3.5 rounded-full border transition cursor-pointer ${
                  activeColorIdx === idx
                    ? "scale-110 border-[#181a15] ring-1 ring-[#181a15]/30"
                    : "border-[#d8d3c8] opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}

        <h3 className="truncate text-[15px] font-medium text-[#686666] transition hover:text-[var(--primary-color)]">
          <Link href={`/product/${product.slug}`} title={product.name}>
            {product.name}
          </Link>
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#999999]">
          <div className="flex items-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${
                  i < Math.round(product.reviewAvg)
                    ? "fill-amber-400 text-amber-400"
                    : "text-neutral-300"
                }`}
              />
            ))}
          </div>
          <span>({product.reviewCount})</span>
        </div>

        {/* Price <-> Add to Cart hover swap */}
        <div className="relative mt-2 h-6 overflow-hidden">
          <div className="product-price-swap flex items-baseline gap-2">
            <span className="text-[15px] font-bold text-[#040404]">
              {formatPrice(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-[13px] font-medium text-[#999999] line-through">
                {formatPrice(product.priceUsd)}
              </span>
            )}
          </div>
          <div className="product-add-swap absolute inset-0 flex items-center">
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={() =>
                  addToCart(product, 1, {
                    size: product.sizes.includes("L")
                      ? "L"
                      : product.sizes[0] || undefined,
                    color: selectedColorObj?.name || undefined,
                  })
                }
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#040404] transition hover:text-[var(--primary-color)]"
              >
                <ShoppingCart className="h-3.5 w-3.5 text-[var(--primary-color)]" />
                <span>{t("addToCart")}</span>
              </button>
            ) : (
              <Link
                href={`/product/${product.slug}`}
                className="text-[13px] font-semibold text-red-600"
              >
                {t("outOfStock")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
