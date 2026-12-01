"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getCartItemKey, type ProductDTO } from "@/lib/types";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalUsd,
    autoPromo,
    bulkDiscountUsd,
    isCartDrawerOpen,
    setCartDrawerOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    formatPrice,
    settings,
    t,
  } = useStore();
  const [upsellPool, setUpsellPool] = useState<ProductDTO[]>([]);

  useEffect(() => {
    if (!isCartDrawerOpen || upsellPool.length > 0) return;
    fetch("/api/products?filter=featured&limit=6")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setUpsellPool(d.items);
      })
      .catch(() => {});
  }, [isCartDrawerOpen, upsellPool.length]);

  if (!isCartDrawerOpen) return null;

  const inCartIds = new Set(cart.map((c) => c.productId));
  const upsells = upsellPool
    .filter((p) => p.stock > 0 && !inCartIds.has(p.id))
    .slice(0, 2);

  const remainingForFree = Math.max(
    0,
    settings.freeShippingThreshold - cartSubtotalUsd
  );
  const freeProgress = Math.min(
    100,
    Math.round((cartSubtotalUsd / Math.max(1, settings.freeShippingThreshold)) * 100)
  );

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e7e7e7] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--primary-color)]" />
            <h2 className="text-base font-semibold text-[#040404]">
              {t("yourCart")} ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="rounded-md p-1.5 text-[#686666] transition hover:bg-[#f8f8f8] hover:text-[#040404]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-[#e7e7e7] bg-[#f8f8f8] px-6 py-3">
          <p className="text-xs text-[#040404]">
            {remainingForFree === 0 ? (
              <span className="font-semibold text-emerald-700">
                You unlocked FREE standard shipping!
              </span>
            ) : (
              <>
                Add{" "}
                <span className="font-semibold text-[var(--primary-color)]">
                  {formatPrice(remainingForFree)}
                </span>{" "}
                more for free shipping
              </>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full rounded-full bg-[var(--primary-color)] transition-all duration-300"
              style={{ width: `${freeProgress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f8f8] text-[#999999]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="text-base font-semibold text-[#040404]">
                {t("emptyBag")}
              </p>
              <p className="mt-1 text-sm text-[#686666]">
                Explore curated minimal pieces and add them here.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="mt-5 rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
              >
                {t("browseShop")}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => {
                const lineKey = getCartItemKey(item);
                return (
                <div
                  key={lineKey}
                  className="flex gap-3.5 border-b border-[#f0f0f0] pb-4"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-[#f6f6f6] p-1"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="line-clamp-1 text-sm font-semibold text-[#040404] hover:text-[var(--primary-color)]"
                        >
                          {item.name}
                        </Link>
                        {(item.selectedColor || item.selectedSize) && (
                          <p className="mt-0.5 text-xs text-[#686666]">
                            {[item.selectedColor, item.selectedSize]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                          <p className="mt-0.5 text-[11px] font-medium text-[#576335]">
                            + {item.selectedAddOns.join(", ")}
                          </p>
                        )}
                        {item.customNote && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] italic text-[#8a867b]">
                            Note: {item.customNote}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.productId,
                            item.selectedColor,
                            item.selectedSize,
                            lineKey
                          )
                        }
                        className="text-[#999999] transition hover:text-red-600"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-[#e7e7e7]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.quantity - 1,
                              item.selectedColor,
                              item.selectedSize,
                              lineKey
                            )
                          }
                          className="px-2 py-1 text-xs text-[#686666] hover:text-[#040404]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.quantity + 1,
                              item.selectedColor,
                              item.selectedSize,
                              lineKey
                            )
                          }
                          className="px-2 py-1 text-xs text-[#686666] hover:text-[#040404]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#040404]">
                        {formatPrice(item.unitPriceUsd * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {cart.length > 0 && upsells.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#e7e2d6] bg-[#faf8f4] p-3.5">
              <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#576335]">
                <Sparkles className="h-3.5 w-3.5 text-[#c99a63]" />
                Complete Your Fit
              </p>
              <div className="space-y-2.5">
                {upsells.map((u) => {
                  const uPrice = u.salePriceUsd ?? u.priceUsd;
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-[#e8e3d8] bg-white p-2"
                    >
                      <Link
                        href={`/product/${u.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <img
                          src={u.primaryImage}
                          alt={u.name}
                          className="h-11 w-11 shrink-0 rounded bg-[#f5f2eb] object-cover object-top"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#181a15]">
                            {u.name}
                          </p>
                          <p className="text-xs font-bold text-[#576335]">
                            {formatPrice(uPrice)}
                          </p>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(u, 1, {
                            size: u.sizes.includes("L") ? "L" : u.sizes[0],
                            color: u.colors[0]?.name,
                          })
                        }
                        className="shrink-0 rounded-md bg-[#181a15] px-2.5 py-1.5 text-[11px] font-bold text-[#e6dfd3] transition hover:bg-[#576335] cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#e7e7e7] bg-[#fafafa] p-6">
            {autoPromo && (
              <div className="mb-2 flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Tag className="h-3.5 w-3.5" />
                  Auto-Promo ({autoPromo.code})
                </span>
                <span className="font-bold">-{formatPrice(autoPromo.discountUsd)}</span>
              </div>
            )}
            {bulkDiscountUsd > 0 && (
              <div className="mb-2 flex items-center justify-between rounded-md border border-[#576335]/30 bg-[#f7f5f0] px-3 py-2 text-xs text-[#576335]">
                <span className="font-semibold">
                  Bundle Tier ({settings.themeOptions.bulkDiscountMinQty}+ items ·{" "}
                  {settings.themeOptions.bulkDiscountPercent}% off)
                </span>
                <span className="font-bold">-{formatPrice(bulkDiscountUsd)}</span>
              </div>
            )}
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#686666]">{t("subtotal")}</span>
              <span className="text-lg font-bold text-[#040404]">
                {formatPrice(
                  Math.max(0, cartSubtotalUsd - (autoPromo?.discountUsd ?? 0) - bulkDiscountUsd)
                )}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="flex items-center justify-center rounded-full border-2 border-[#040404] py-2.5 text-xs font-semibold uppercase tracking-wide text-[#040404] transition hover:bg-[#040404] hover:text-white"
              >
                {t("viewCart")}
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="flex items-center justify-center rounded-full border-2 border-[var(--primary-color)] bg-[var(--primary-color)] py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition hover:opacity-90"
              >
                {t("checkout")}
              </Link>
            </div>
            {settings.themeOptions.cartFooterNote?.trim() && (
              <p className="mt-3 text-center text-[11px] text-[#686666]">
                {settings.themeOptions.cartFooterNote}
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
