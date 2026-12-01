"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Lock,
  MapPin,
  ShoppingBag,
  Tag,
  Truck,
  Upload,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getCartItemKey } from "@/lib/types";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { BD_DIVISIONS } from "@/lib/bd-districts";

interface SavedAddressItem {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  district: string;
  postalCode: string | null;
  isDefault: boolean;
}

interface ShippingOption {
  id: string;
  name: string;
  estimatedDays: string;
  freeAboveUsd: number;
  originalFeeUsd: number;
  feeUsd: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    cartSubtotalUsd,
    autoPromo,
    clearCart,
    currency,
    formatPrice,
    settings,
    user,
    notify,
    t,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("Dhaka");
  const [shippingDistrict, setShippingDistrict] = useState("Dhaka");
  const [shippingPostal, setShippingPostal] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "COD" | "BKASH" | "NAGAD" | "CARD"
  >("COD");
  const [paymentTxId, setPaymentTxId] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);

  const [savedAddresses, setSavedAddresses] = useState<SavedAddressItem[]>([]);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountUsd, setDiscountUsd] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || "");
      fetch("/api/account/addresses")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.addresses?.length) {
            setSavedAddresses(data.addresses);
            const def =
              data.addresses.find((a: SavedAddressItem) => a.isDefault) ||
              data.addresses[0];
            if (def) {
              setCustomerName((prev) => prev || def.fullName);
              setCustomerPhone((prev) => prev || def.phone);
              setShippingAddress((prev) => prev || def.street);
              setShippingCity((prev) => (prev === "Dhaka" ? def.city : prev));
              setShippingDistrict((prev) =>
                prev === "Dhaka" ? def.district : prev
              );
              setShippingPostal((prev) => prev || def.postalCode || "");
            }
          }
        })
        .catch(() => {});
    }
    const savedCoupon = sessionStorage.getItem("habbito_coupon");
    if (savedCoupon && cartSubtotalUsd > 0) {
      setCouponCode(savedCoupon);
      fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: savedCoupon, subtotalUsd: cartSubtotalUsd }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            setDiscountUsd(data.discountUsd);
            setAppliedCode(data.code);
          }
        })
        .catch(() => {});
    }
  }, [user, cartSubtotalUsd]);

  const activeDiscountUsd = appliedCode
    ? discountUsd
    : autoPromo?.discountUsd ?? 0;
  const activePromoCode = appliedCode ?? autoPromo?.code ?? null;
  const bulkMinQty = settings.themeOptions.bulkDiscountMinQty || 0;
  const bulkPct = settings.themeOptions.bulkDiscountPercent || 0;
  const bulkSavingUsd =
    bulkMinQty > 0 && bulkPct > 0 && cartCount >= bulkMinQty
      ? Number(
          ((Math.max(0, cartSubtotalUsd - activeDiscountUsd) * bulkPct) / 100).toFixed(2)
        )
      : 0;
  const afterDiscount = Math.max(0, cartSubtotalUsd - activeDiscountUsd - bulkSavingUsd);

  useEffect(() => {
    const emailTrimmed = customerEmail.trim();
    if (!emailTrimmed.includes("@") || cart.length === 0) return;
    const timer = setTimeout(() => {
      fetch("/api/abandoned-carts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailTrimmed,
          customerName: customerName.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined,
          subtotalUsd: cartSubtotalUsd,
          itemCount: cartCount,
          items: cart.map((i) => ({
            name: i.name,
            quantity: i.quantity,
            unitPriceUsd: i.unitPriceUsd,
            selectedSize: i.selectedSize,
            selectedColor: i.selectedColor,
          })),
        }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [customerEmail, customerName, customerPhone, cart, cartCount, cartSubtotalUsd]);

  useEffect(() => {
    if (cart.length === 0) return;
    fetch(
      `/api/shipping/calculate?district=${encodeURIComponent(shippingDistrict)}&subtotalUsd=${afterDiscount}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.options) {
          setShippingOptions(data.options);
          setSelectedZoneId((prev) =>
            data.options.some((o: ShippingOption) => o.id === prev)
              ? prev
              : data.options[0]?.id || ""
          );
        }
      })
      .catch(() => {});
  }, [shippingDistrict, afterDiscount, cart.length]);

  const selectedOption = shippingOptions.find((o) => o.id === selectedZoneId);
  const shippingUsd =
    cart.length === 0
      ? 0
      : selectedOption
      ? selectedOption.feeUsd
      : afterDiscount >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFeeUsd;
  const taxUsd = Number(
    ((afterDiscount * (settings.taxRatePercent || 0)) / 100).toFixed(2)
  );
  const totalUsd = Number((afterDiscount + taxUsd + shippingUsd).toFixed(2));

  function applySavedAddress(addr: SavedAddressItem) {
    setCustomerName(addr.fullName);
    setCustomerPhone(addr.phone);
    setShippingAddress(addr.street);
    setShippingCity(addr.city);
    setShippingDistrict(addr.district);
    setShippingPostal(addr.postalCode || "");
    notify(`Applied "${addr.label}" address`);
  }

  async function handleUploadProof(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload-proof", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setPaymentProofUrl(data.url);
        notify("Payment screenshot uploaded.");
      } else {
        notify(data.error || "Upload failed.", "error");
      }
    } finally {
      setUploadingProof(false);
    }
  }

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotalUsd: cartSubtotalUsd }),
    });
    const data = await res.json();
    if (res.ok) {
      setDiscountUsd(data.discountUsd);
      setAppliedCode(data.code);
      notify(`Coupon ${data.code} applied!`);
    } else {
      notify(data.error || "Invalid coupon code.", "error");
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          shippingCity,
          shippingDistrict,
          shippingPostal,
          shippingZoneId: selectedZoneId || undefined,
          notes,
          currency,
          paymentMethod,
          paymentTxId: paymentTxId.trim() || undefined,
          paymentProofUrl: paymentProofUrl || undefined,
          couponCode: appliedCode || undefined,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            selectedColor: i.selectedColor,
            selectedSize: i.selectedSize,
            ...(i.selectedAddOns?.length
              ? { selectedAddOns: i.selectedAddOns }
              : {}),
            ...(i.customNote ? { customNote: i.customNote } : {}),
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        sessionStorage.removeItem("habbito_coupon");
        clearCart();
        notify("Order placed successfully!");
        router.push(`/order-success/${data.order.orderNumber}`);
      } else {
        notify(data.error || "Failed to place order.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb
          title="Checkout"
          trail={[{ label: "Cart", href: "/cart" }]}
        />

        <section className="py-12">
          <div className="velora-container">
            {cart.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] py-16 text-center">
                <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-[#999999]" />
                <p className="text-lg font-semibold">Your bag is empty</p>
                <Link
                  href="/shop"
                  className="mt-4 inline-block rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase text-white"
                >
                  Return to Shop
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleCheckout}
                className="grid grid-cols-1 gap-10 lg:grid-cols-12"
              >
                {/* Billing & Shipping */}
                <div className="space-y-8 lg:col-span-7">
                  <div className="rounded-lg border border-[#ececec] bg-white p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#040404]">
                        {t("shippingDetails")}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShippingCity("Chattogram");
                            setShippingDistrict("Chattogram");
                            setShippingAddress(
                              "Outlet 01 In-Store Pickup — Khaja Road, Khorompara Mor, Bahaddarhat"
                            );
                            setShippingPostal("4212");
                            notify(
                              "Outlet 01 (Bahaddarhat, Chattogram) Free Pickup selected!"
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#576335] bg-[#576335] px-3 py-1 text-[11px] font-bold text-[#e6dfd3] transition hover:opacity-90 cursor-pointer"
                        >
                          <MapPin className="h-3 w-3 text-[#c99a63]" />
                          <span>Free Bahaddarhat Pickup</span>
                        </button>
                        {savedAddresses.length > 0 && (
                          <>
                            <span className="text-[11px] font-medium text-[#686666]">
                              Saved:
                            </span>
                            {savedAddresses.map((addr) => (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => applySavedAddress(addr)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#e0e0e0] bg-[#f8f8f8] px-2.5 py-1 text-[11px] font-semibold text-[#040404] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                              >
                                <MapPin className="h-3 w-3" />
                                {addr.label} ({addr.district})
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Arafat Rahman"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="e.g. 01716-XXXXXX"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Street Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="House, Road, Apartment / Area"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          {t("districtLabel")}
                        </label>
                        <select
                          required
                          value={shippingDistrict}
                          onChange={(e) => setShippingDistrict(e.target.value)}
                          className="h-11 w-full rounded-md border border-[#e0e0e0] bg-white px-3 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        >
                          {BD_DIVISIONS.map((div) => (
                            <optgroup key={div.division} label={div.division}>
                              {div.districts.map((dist) => (
                                <option key={dist} value={dist}>
                                  {dist}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={shippingPostal}
                          onChange={(e) => setShippingPostal(e.target.value)}
                          placeholder="1213"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#040404]">
                          Order Notes (Optional)
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Delivery instructions"
                          className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping Methods */}
                  {shippingOptions.length > 0 && (
                    <div className="rounded-lg border border-[#ececec] bg-white p-6">
                      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#040404]">
                        <Truck className="h-4 w-4 text-[var(--primary-color)]" />
                        Delivery Zone &amp; Shipping Method
                      </h2>
                      <div className="space-y-2.5">
                        {shippingOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedZoneId(opt.id)}
                            className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition ${
                              selectedZoneId === opt.id
                                ? "border-[var(--primary-color)] bg-[var(--primary-color)]/5"
                                : "border-[#e7e7e7] hover:border-[#040404]"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#040404]">
                                {opt.name}
                              </p>
                              <p className="text-xs text-[#686666]">
                                Est. {opt.estimatedDays} · Free above{" "}
                                {formatPrice(opt.freeAboveUsd)}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-[#040404]">
                              {opt.feeUsd === 0
                                ? "FREE"
                                : formatPrice(opt.feeUsd)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Payment Methods */}
                  <div className="rounded-lg border border-[#ececec] bg-white p-6">
                    <h2 className="mb-4 text-lg font-bold text-[#040404]">
                      {t("paymentMethod")}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          key: "COD",
                          title: "Cash on Delivery (COD)",
                          desc: "পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ করুন",
                        },
                        {
                          key: "BKASH",
                          title: "bKash Send Money / Payment",
                          desc: "Official bKash: 01716-863259",
                        },
                        {
                          key: "NAGAD",
                          title: "Nagad Send Money",
                          desc: "Official Nagad: 01716-863259",
                        },
                        {
                          key: "CARD",
                          title:
                            settings.themeOptions.sslcommerzEnabled
                              ? "SSLCommerz / Card Gateway"
                              : settings.themeOptions.stripeEnabled
                              ? "Stripe Card Express"
                              : "Visa / Mastercard",
                          desc:
                            settings.themeOptions.sslcommerzEnabled
                              ? "Instant BD Cards, MFS & NetBanking (Sandbox Enabled)"
                              : settings.themeOptions.stripeEnabled
                              ? "Instant International & Local Card Checkout (Sandbox Enabled)"
                              : "Pay securely by debit or credit card",
                        },
                      ].map((pm) => (
                        <button
                          key={pm.key}
                          type="button"
                          onClick={() =>
                            setPaymentMethod(
                              pm.key as "COD" | "BKASH" | "NAGAD" | "CARD"
                            )
                          }
                          className={`flex items-start justify-between rounded-lg border p-4 text-left transition ${
                            paymentMethod === pm.key
                              ? "border-[var(--primary-color)] bg-[var(--primary-color)]/5"
                              : "border-[#e7e7e7] hover:border-[#040404]"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#040404]">
                              {pm.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#686666]">
                              {pm.desc}
                            </p>
                          </div>
                          {paymentMethod === pm.key && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--primary-color)]" />
                          )}
                        </button>
                      ))}
                    </div>

                    {(paymentMethod === "BKASH" || paymentMethod === "NAGAD") && (
                      <div className="mt-4 space-y-3 rounded-lg border border-dashed border-[#c99a63] bg-[#f7f5f0] p-4">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#181a15]">
                            {paymentMethod === "BKASH" ? "bKash" : "Nagad"} Official Number:{" "}
                            <span className="rounded bg-[#576335] px-2 py-0.5 font-mono text-[#e6dfd3]">
                              {settings.hotline || "01716-863259"}
                            </span>
                          </p>
                          <p className="text-[11px] text-[#62635c]">
                            উপরের নম্বরে টাকা পাঠিয়ে নিচে আপনার Transaction ID (TxID) অথবা পেমেন্ট স্ক্রিনশট যুক্ত করুন (রেফারেন্সে আপনার মোবাইল নম্বর দিন)।
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#686666]">
                              Transaction ID (TxID)
                            </label>
                            <input
                              type="text"
                              value={paymentTxId}
                              onChange={(e) => setPaymentTxId(e.target.value)}
                              placeholder="e.g. TXN8K29LM10"
                              className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs uppercase focus:border-[var(--primary-color)] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#686666]">
                              Upload Payment Screenshot
                            </label>
                            <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded border border-[#e0e0e0] bg-white px-3 text-xs font-medium text-[#040404] hover:border-[var(--primary-color)]">
                              <Upload className="h-3.5 w-3.5" />
                              <span>
                                {uploadingProof
                                  ? "Uploading..."
                                  : paymentProofUrl
                                  ? "Proof Uploaded ✓"
                                  : "Choose Image"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleUploadProof}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                        {paymentProofUrl && (
                          <p className="text-[11px] text-emerald-700">
                            Uploaded: {paymentProofUrl}
                          </p>
                        )}
                      </div>
                    )}

                    {paymentMethod === "CARD" &&
                      (settings.themeOptions.sslcommerzEnabled ||
                        settings.themeOptions.stripeEnabled) && (
                        <div className="mt-4 space-y-2.5 rounded-lg border border-dashed border-[#576335] bg-[#f7f5f0] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#181a15]">
                              {settings.themeOptions.sslcommerzEnabled
                                ? "SSLCommerz Instant Sandbox Gateway"
                                : "Stripe Express Sandbox Card"}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setPaymentTxId(
                                  `${settings.themeOptions.sslcommerzEnabled ? "SSL" : "STRP"}-${Math.floor(100000 + Math.random() * 900000)}`
                                )
                              }
                              className="rounded bg-[#576335] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#181a15] cursor-pointer"
                            >
                              Authorize Sandbox Card
                            </button>
                          </div>
                          <input
                            type="text"
                            value={paymentTxId}
                            onChange={(e) => setPaymentTxId(e.target.value)}
                            placeholder="Gateway Auth Reference (click Authorize or enter Ref)"
                            className="h-9 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs font-mono uppercase"
                          />
                        </div>
                      )}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-5">
                  <div className="rounded-lg border border-[#ececec] bg-[#f8f8f8] p-6">
                    <h2 className="border-b border-[#e5e5e5] pb-4 text-lg font-bold text-[#040404]">
                      {t("orderSummary")}
                    </h2>

                    <div className="mt-4 divide-y divide-[#e8e8e8]">
                      {cart.map((item) => (
                        <div
                          key={getCartItemKey(item)}
                          className="flex items-center justify-between gap-3 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-12 rounded bg-white object-contain p-1"
                            />
                            <div>
                              <p className="font-medium text-[#040404]">
                                {item.name}{" "}
                                <span className="text-xs text-[#686666]">
                                  × {item.quantity}
                                </span>
                              </p>
                              {(item.selectedColor || item.selectedSize) && (
                                <p className="text-xs text-[#999999]">
                                  {[item.selectedColor, item.selectedSize]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              )}
                              {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                                <p className="text-[11px] font-medium text-[#576335]">
                                  + {item.selectedAddOns.join(", ")}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="font-semibold">
                            {formatPrice(item.unitPriceUsd * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Coupon */}
                    <div className="mt-5 flex gap-2 border-t border-[#e5e5e5] pt-5">
                      <div className="relative flex-1">
                        <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#999999]" />
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Promo code"
                          className="h-10 w-full rounded border border-[#e0e0e0] bg-white pl-9 pr-3 text-xs uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="h-10 rounded bg-[#040404] px-4 text-xs font-semibold uppercase text-white"
                      >
                        Apply
                      </button>
                    </div>

                    <div className="mt-5 space-y-2.5 border-t border-[#e5e5e5] pt-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#686666]">Subtotal</span>
                        <span className="font-semibold">
                          {formatPrice(cartSubtotalUsd)}
                        </span>
                      </div>
                      {activeDiscountUsd > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>
                            {appliedCode ? "Discount" : "Auto-Promo"} ({activePromoCode})
                          </span>
                          <span>-{formatPrice(activeDiscountUsd)}</span>
                        </div>
                      )}
                      {bulkSavingUsd > 0 && (
                        <div className="flex justify-between text-[#576335]">
                          <span>
                            Bundle Tier ({bulkMinQty}+ pcs · {bulkPct}% off)
                          </span>
                          <span>-{formatPrice(bulkSavingUsd)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#686666]">
                          Shipping{" "}
                          {selectedOption ? `(${selectedOption.name})` : ""}
                        </span>
                        <span className="font-semibold">
                          {shippingUsd === 0
                            ? "FREE"
                            : formatPrice(shippingUsd)}
                        </span>
                      </div>
                      {taxUsd > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#686666]">
                            Tax / VAT ({settings.taxRatePercent}%)
                          </span>
                          <span className="font-semibold">
                            {formatPrice(taxUsd)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-[#e5e5e5] pt-3 text-base font-bold text-[#040404]">
                        <span>Order Total</span>
                        <span className="text-[var(--primary-color)]">
                          {formatPrice(totalUsd)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary-color)] py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      {submitting ? "..." : t("placeOrder")}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
