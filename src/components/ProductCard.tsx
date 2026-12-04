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

  const singleTag =
    product.stock <= 0
      ? { label: "Out of stock", tone: "danger" as const }
      : discountPct > 0
      ? { label: `Save ${discountPct}%`, tone: "tag" as const }
      : product.badgeText
      ? { label: product.badgeText, tone: "tag" as const }
      : null;

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  if (layout === "list") {
    return (
      <div className="group flex flex-col gap-5 rounded-xl border border-[#1f1b16]/8 bg-white p-4 transition-colors duration-150 hover:border-[#1f1b16]/16 sm:flex-row">
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-square w-full shrink-0 overflow-hidden rounded-lg bg-[#f7f4ee] sm:w-52"
        >
          <img
            src={product.primaryImage}
            alt={product.name}
            className="h-full w-full object-cover object-top"
          />
          {singleTag && (
            <span
              className={`absolute left-3 top-3 rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                singleTag.tone === "danger"
                  ? "bg-[#dc2626] text-white"
                  : "bg-[#161513] text-[#efe9de]"
              }`}
            >
              {singleTag.label}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between">
          <div>
            <p className="text-xs text-[#7b7266]">{product.categoryName}</p>
            <h3 className="mt-1 text-base font-medium text-[#1f1b16] hover:text-[var(--primary-color)]">
              <Link href={`/product/${product.slug}`}>{product.name}</Link>
            </h3>
            {product.reviewCount > 0 && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#7b7266]">
                <div className="flex items-center gap-0.5 text-[#c99a63]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 stroke-[1.5] ${
                        i < Math.round(product.reviewAvg)
                          ? "fill-[#c99a63] text-[#c99a63]"
                          : "text-[#d4cdbd]"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono tabular-nums">
                  ({product.reviewCount})
                </span>
              </div>
            )}
            <p className="mt-2.5 line-clamp-2 text-sm text-[#5e554a]">
              {product.shortDescription}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-lg font-medium text-[#1f1b16] tabular-nums">
                {formatPrice(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="font-mono text-sm text-[#7b7266] line-through tabular-nums">
                  {formatPrice(product.priceUsd)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {to.enableQuickView && (
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(product)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1f1b16]/10 text-[#5e554a] transition-colors duration-150 hover:border-[#1f1b16]/25 hover:text-[#1f1b16] cursor-pointer"
                  title="Quick View"
                >
                  <Eye className="h-4 w-4 stroke-[1.5]" />
                </button>
              )}
              {to.enableWishlist && (
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 cursor-pointer ${
                    wishlisted
                      ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-[#efe9de]"
                      : "border-[#1f1b16]/10 text-[#5e554a] hover:border-[#1f1b16]/25 hover:text-[#1f1b16]"
                  }`}
                  title="Wishlist"
                >
                  <Heart className="h-4 w-4 stroke-[1.5]" />
                </button>
              )}
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, 1)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#161513] px-4 text-xs font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[var(--primary-color)] disabled:cursor-not-allowed disabled:bg-neutral-300 cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4 stroke-[1.5]" />
                <span>{product.stock > 0 ? "Add to bag" : "Out of stock"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-card group flex flex-col">
      <div className="product-card-thumb relative mb-3 aspect-[4/5] overflow-hidden rounded-xl border border-[#1f1b16]/8 bg-[#f7f4ee]">
        {singleTag && (
          <span
            className={`pointer-events-none absolute left-3 top-3 z-10 rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
              singleTag.tone === "danger"
                ? "bg-[#dc2626] text-white"
                : "bg-[#161513] text-[#efe9de]"
            }`}
          >
            {singleTag.label}
          </span>
        )}

        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={displayPrimaryImage}
            alt={product.name}
            className="h-full w-full object-cover object-top"
          />
          {activeColorIdx === 0 && product.secondaryImage?.trim() ? (
            <img
              src={product.secondaryImage}
              alt={`${product.name} alternate`}
              className="product-img-secondary absolute inset-0 h-full w-full bg-[#f7f4ee] object-cover object-top opacity-0 transition-opacity duration-200"
            />
          ) : null}
        </Link>

        {/* Quiet Size Quick-Add Bar */}
        {product.stock > 0 && product.sizes.length > 0 && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 flex translate-y-1.5 items-center justify-center gap-1 rounded-lg bg-[#161513] px-2 py-1.5 opacity-0 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
            <span className="mr-1 hidden text-[11px] text-[#aaa398] sm:inline">
              Quick add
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
                className="rounded-[4px] border border-[#efe9de]/15 bg-[#262421] px-2 py-0.5 font-mono text-[11px] font-medium text-[#efe9de] transition-colors duration-150 hover:border-[#c99a63] hover:bg-[var(--primary-color)] cursor-pointer"
              >
                {sz}
              </button>
            ))}
          </div>
        )}

        {/* Quiet Tool Icons */}
        {(to.enableCompare || to.enableQuickView || to.enableWishlist) && (
          <div className="product-action-bar absolute right-2.5 top-2.5 z-10 flex flex-col gap-1.5">
            {to.enableQuickView && (
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                title="Quick view"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-white text-[#5e554a] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 hover:bg-[var(--primary-color)] hover:text-[#efe9de] cursor-pointer"
              >
                <Eye className="h-4 w-4 stroke-[1.5]" />
              </button>
            )}
            {to.enableWishlist && (
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                title="Wishlist"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 cursor-pointer ${
                  wishlisted
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-[#efe9de]"
                    : "border-[#1f1b16]/10 bg-white text-[#5e554a] hover:bg-[var(--primary-color)] hover:text-[#efe9de]"
                }`}
              >
                <Heart
                  className={`h-4 w-4 stroke-[1.5] ${
                    wishlisted ? "fill-current" : ""
                  }`}
                />
              </button>
            )}
            {to.enableCompare && (
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                title="Compare"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 cursor-pointer ${
                  compared
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-[#efe9de]"
                    : "border-[#1f1b16]/10 bg-white text-[#5e554a] hover:bg-[var(--primary-color)] hover:text-[#efe9de]"
                }`}
              >
                <ArrowLeftRight className="h-4 w-4 stroke-[1.5]" />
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
                className={`h-3.5 w-3.5 rounded-full border transition-transform duration-150 cursor-pointer ${
                  activeColorIdx === idx
                    ? "border-[#1f1b16] ring-1 ring-[#1f1b16]/35"
                    : "border-[#1f1b16]/15 opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}

        <h3 className="truncate text-sm font-medium text-[#1f1b16] transition-colors duration-150 hover:text-[var(--primary-color)]">
          <Link href={`/product/${product.slug}`} title={product.name}>
            {product.name}
          </Link>
        </h3>

        {product.reviewCount > 0 && (
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#7b7266]">
            <div className="flex items-center gap-0.5 text-[#c99a63]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 stroke-[1.5] ${
                    i < Math.round(product.reviewAvg)
                      ? "fill-[#c99a63] text-[#c99a63]"
                      : "text-[#d4cdbd]"
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-[11px] tabular-nums">
              ({product.reviewCount})
            </span>
          </div>
        )}

        {/* Price <-> Add to Cart subtle swap */}
        <div className="relative mt-1.5 h-6 overflow-hidden">
          <div className="product-price-swap flex items-baseline gap-2">
            <span className="font-mono text-[15px] font-medium text-[#1f1b16] tabular-nums">
              {formatPrice(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="font-mono text-[13px] text-[#7b7266] line-through tabular-nums">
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
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#576335] transition-colors duration-150 hover:text-[#1f1b16] cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>{t("addToCart")}</span>
              </button>
            ) : (
              <Link
                href={`/product/${product.slug}`}
                className="text-[13px] font-medium text-[#dc2626]"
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
