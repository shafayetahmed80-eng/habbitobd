"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PackageSearch, Printer, Truck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { formatMoney, type CurrencyCode } from "@/lib/currency";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  shippingCity: string;
  shippingDistrict: string;
  shippingMethod?: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNote: string | null;
  currency: string;
  exchangeRate: number;
  totalUsd: number;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    productImage: string;
    quantity: number;
    totalPriceUsd: number;
  }[];
  history?: {
    id: string;
    action: string;
    description: string;
    createdBy: string | null;
    createdAt: string;
  }[];
  returns?: {
    id: string;
    returnNumber: string;
    reason: string;
    status: string;
    adminNote: string | null;
    createdAt: string;
  }[];
}

const STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialNum = searchParams.get("orderNumber") || "";

  const [orderNumber, setOrderNumber] = useState(initialNum);
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(num: string, c?: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ orderNumber: num.trim() });
      if (c?.trim()) params.set("contact", c.trim());
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
      } else {
        setOrder(null);
        setError(data.error || "Order not found");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialNum) lookup(initialNum);
  }, [initialNum]);

  const currentStepIdx = order ? STEPS.indexOf(order.orderStatus) : -1;

  return (
    <section className="py-12">
      <div className="velora-container max-w-3xl">
        <div className="rounded-xl border border-[#ececec] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f8f8] text-[var(--primary-color)]">
              <PackageSearch className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#040404]">
                Track Your Shipment
              </h2>
              <p className="text-xs text-[#686666]">
                Enter your Order Number (e.g.,{" "}
                <button
                  type="button"
                  onClick={() => {
                    setOrderNumber("VLR-2026-1001");
                    lookup("VLR-2026-1001");
                  }}
                  className="font-semibold text-[var(--primary-color)] underline"
                >
                  VLR-2026-1001
                </button>
                ) to check live status.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookup(orderNumber, contact);
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Order Number (e.g. VLR-2026-1001)"
              className="h-12 rounded-md border border-[#e0e0e0] px-4 text-sm uppercase focus:border-[var(--primary-color)] focus:outline-none sm:col-span-5"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or Phone (optional)"
              className="h-12 rounded-md border border-[#e0e0e0] px-4 text-sm focus:border-[var(--primary-color)] focus:outline-none sm:col-span-4"
            />
            <button
              type="submit"
              disabled={loading}
              className="h-12 rounded-md bg-[var(--primary-color)] px-5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 sm:col-span-3"
            >
              {loading ? "Checking..." : "Track Order"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {order && (
            <div className="mt-8 border-t border-[#ececec] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#686666]">Order Number</p>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-[#040404]">
                      {order.orderNumber}
                    </p>
                    <Link
                      href={`/invoice/${order.orderNumber}`}
                      className="inline-flex items-center gap-1 rounded border border-[#e0e0e0] px-2.5 py-1 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Invoice
                    </Link>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#686666]">Total</p>
                  <p className="text-lg font-bold text-[var(--primary-color)]">
                    {formatMoney(order.totalUsd, "BDT", order.exchangeRate)}
                  </p>
                </div>
              </div>

              {order.orderStatus === "CANCELLED" ? (
                <div className="mt-5 rounded-md bg-red-50 p-4 text-sm font-semibold text-red-600">
                  This order has been cancelled.
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-5 gap-2">
                  {STEPS.map((step, i) => {
                    const done = i <= currentStepIdx;
                    return (
                      <div key={step} className="text-center">
                        <div
                          className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                            done
                              ? "bg-[var(--primary-color)] text-white"
                              : "bg-[#f0f0f0] text-[#999999]"
                          }`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                        </div>
                        <p
                          className={`mt-2 text-[11px] font-semibold ${
                            done ? "text-[#040404]" : "text-[#999999]"
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {order.trackingNote && (
                <div className="mt-5 flex items-center gap-2.5 rounded-md bg-[#f8f8f8] px-4 py-3 text-sm text-[#040404]">
                  <Truck className="h-4 w-4 shrink-0 text-[var(--primary-color)]" />
                  <span>{order.trackingNote}</span>
                </div>
              )}

              <div className="mt-5 divide-y divide-[#f0f0f0] border-t border-[#ececec]">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-11 w-11 rounded bg-[#f6f6f6] object-contain p-1"
                      />
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                    </div>
                    <span className="font-semibold">
                      {formatMoney(item.totalPriceUsd, "BDT", order.exchangeRate)}
                    </span>
                  </div>
                ))}
              </div>

              {order.returns && order.returns.length > 0 && (
                <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#040404]">
                    Return / Refund Status
                  </p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {order.returns.map((ret) => (
                      <div
                        key={ret.id}
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="text-[#444]">
                          <strong>{ret.returnNumber}</strong> — {ret.reason}
                          {ret.adminNote ? ` (${ret.adminNote})` : ""}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 font-bold text-[#040404]">
                          {ret.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {order.history && order.history.length > 0 && (
                <div className="mt-6 border-t border-[#ececec] pt-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#040404]">
                    Order Activity Timeline
                  </p>
                  <ol className="relative ml-2 space-y-4 border-l border-[#e0e0e0] pl-5">
                    {order.history.map((h) => (
                      <li key={h.id} className="relative text-xs">
                        <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--primary-color)] ring-4 ring-white" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#040404]">
                            {h.action}
                          </span>
                          <span className="text-[11px] text-[#888888]">
                            {new Date(h.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#686666]">{h.description}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Track Order" />
        <Suspense fallback={<div className="velora-container py-12">Loading...</div>}>
          <TrackOrderInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
