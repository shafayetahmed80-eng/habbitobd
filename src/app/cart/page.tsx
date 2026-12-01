"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getCartItemKey } from "@/lib/types";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotalUsd,
    autoPromo,
    updateCartQty,
    removeFromCart,
    formatPrice,
    settings,
    notify,
  } = useStore();

  const [couponCode, setCouponCode] = useState("");
  const [discountUsd, setDiscountUsd] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const effectiveDiscountUsd = appliedCode
    ? discountUsd
    : autoPromo?.discountUsd ?? 0;
  const effectivePromoLabel = appliedCode ?? autoPromo?.code ?? null;
  const bulkMinQty = settings.themeOptions.bulkDiscountMinQty || 0;
  const bulkPct = settings.themeOptions.bulkDiscountPercent || 0;
  const bulkSavingUsd =
    bulkMinQty > 0 && bulkPct > 0 && cartCount >= bulkMinQty
      ? Number(
          ((Math.max(0, cartSubtotalUsd - effectiveDiscountUsd) * bulkPct) / 100).toFixed(2)
        )
      : 0;
  const afterDiscount = Math.max(0, cartSubtotalUsd - effectiveDiscountUsd - bulkSavingUsd);
  const shippingUsd =
    cart.length === 0
      ? 0
      : afterDiscount >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFeeUsd;
  const grandTotalUsd = afterDiscount + shippingUsd;

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          subtotalUsd: cartSubtotalUsd,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDiscountUsd(data.discountUsd);
        setAppliedCode(data.code);
        sessionStorage.setItem("habbito_coupon", data.code);
        notify(`Coupon ${data.code} applied!`);
      } else {
        notify(data.error || "Invalid coupon code.", "error");
      }
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Shopping Cart" />

        <section className="py-12">
          <div className="velora-container">
            {cart.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] py-20 text-center">
                <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-[#999999]" />
                <h2 className="text-xl font-bold text-[#040404]">
                  Your shopping cart is empty
                </h2>
                <p className="mt-2 text-sm text-[#686666]">
                  Discover handcrafted wooden decor, apparel, and lifestyle gifts.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Continue Shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                {/* Table */}
                <div className="lg:col-span-8">
                  <div className="overflow-x-auto rounded-lg border border-[#ececec]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#ececec] bg-[#f8f8f8] text-xs font-semibold uppercase text-[#040404]">
                        <tr>
                          <th className="px-5 py-4">Product</th>
                          <th className="px-4 py-4">Price</th>
                          <th className="px-4 py-4">Quantity</th>
                          <th className="px-4 py-4">Total</th>
                          <th className="px-4 py-4 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ececec]">
                        {cart.map((item) => {
                          const lineKey = getCartItemKey(item);
                          return (
                          <tr key={lineKey}>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-4">
                                <Link
                                  href={`/product/${item.slug}`}
                                  className="h-16 w-16 shrink-0 rounded-md bg-[#f6f6f6] p-1"
                                >
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-full w-full object-contain"
                                  />
                                </Link>
                                <div>
                                  <Link
                                    href={`/product/${item.slug}`}
                                    className="font-semibold text-[#040404] hover:text-[var(--primary-color)]"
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
                                    <p className="mt-0.5 text-[11px] italic text-[#8a867b]">
                                      Note: {item.customNote}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 font-medium">
                              {formatPrice(item.unitPriceUsd)}
                            </td>
                            <td className="px-4 py-4">
                              <div className="inline-flex items-center rounded border border-[#e0e0e0]">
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
                                  className="px-2.5 py-1.5 text-[#686666] hover:text-[#040404]"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-8 text-center font-semibold">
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
                                  className="px-2.5 py-1.5 text-[#686666] hover:text-[#040404]"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-4 font-bold text-[#040404]">
                              {formatPrice(item.unitPriceUsd * item.quantity)}
                            </td>
                            <td className="px-4 py-4 text-right">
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
                                className="rounded p-1.5 text-[#999999] hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Coupon Box */}
                  <form
                    onSubmit={applyCoupon}
                    className="mt-6 flex flex-wrap items-center gap-3"
                  >
                    <div className="relative flex-1 min-w-[220px] max-w-xs">
                      <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Coupon code (try WELCOME10)"
                        className="h-11 w-full rounded-md border border-[#e0e0e0] pl-10 pr-4 text-sm uppercase focus:border-[var(--primary-color)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={applying}
                      className="h-11 rounded-md bg-[#040404] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[var(--primary-color)]"
                    >
                      {applying ? "Checking..." : "Apply Coupon"}
                    </button>
                  </form>
                </div>

                {/* Totals */}
                <div className="lg:col-span-4">
                  <div className="rounded-lg border border-[#ececec] bg-[#f8f8f8] p-6">
                    <h2 className="border-b border-[#e5e5e5] pb-4 text-lg font-bold text-[#040404]">
                      Cart Totals
                    </h2>
                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#686666]">Subtotal</span>
                        <span className="font-semibold">
                          {formatPrice(cartSubtotalUsd)}
                        </span>
                      </div>
                      {effectiveDiscountUsd > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>
                            {appliedCode ? "Coupon" : "Auto-Promo"} ({effectivePromoLabel})
                          </span>
                          <span className="font-semibold">
                            -{formatPrice(effectiveDiscountUsd)}
                          </span>
                        </div>
                      )}
                      {bulkSavingUsd > 0 && (
                        <div className="flex justify-between text-[#576335]">
                          <span>
                            Bundle Tier ({bulkMinQty}+ pcs · {bulkPct}% off)
                          </span>
                          <span className="font-semibold">
                            -{formatPrice(bulkSavingUsd)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#686666]">Shipping</span>
                        <span className="font-semibold">
                          {shippingUsd === 0
                            ? "FREE"
                            : formatPrice(shippingUsd)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#e5e5e5] pt-4 text-base font-bold text-[#040404]">
                        <span>Total</span>
                        <span className="text-[var(--primary-color)]">
                          {formatPrice(grandTotalUsd)}
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/checkout"
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary-color)] py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                    >
                      Proceed to Checkout
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
