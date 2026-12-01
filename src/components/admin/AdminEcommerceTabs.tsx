"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Download,
  MessageSquareReply,
  PackageCheck,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import type { ProductDTO } from "@/lib/types";

interface ShippingZoneRow {
  id: string;
  name: string;
  districtsCsv: string;
  feeUsd: number;
  freeAboveUsd: number;
  estimatedDays: string;
  isActive: boolean;
  sortOrder: number;
}

interface AdminReturnRow {
  id: string;
  returnNumber: string;
  customerName: string;
  customerEmail: string;
  reason: string;
  notes: string | null;
  refundUsd: number;
  status: "PENDING" | "APPROVED" | "COMPLETED" | "REJECTED";
  adminNote: string | null;
  createdAt: string;
  order: {
    orderNumber: string;
    currency: string;
    exchangeRate: number;
    totalUsd: number;
  };
}

interface AdminReviewRow {
  id: string;
  authorName: string;
  authorEmail: string | null;
  rating: number;
  comment: string;
  isApproved: boolean;
  ownerReply: string | null;
  createdAt: string;
  product: { name: string; slug: string };
}

export function AdminInventoryShippingTab({
  products,
  onReloadProducts,
}: {
  products: ProductDTO[];
  onReloadProducts: () => void;
}) {
  const { notify } = useStore();
  const [edits, setEdits] = useState<
    Record<string, { stock: string; priceUsd: string; salePriceUsd: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [zones, setZones] = useState<ShippingZoneRow[]>([]);
  const [zoneName, setZoneName] = useState("");
  const [zoneDistricts, setZoneDistricts] = useState("");
  const [zoneFee, setZoneFee] = useState("4");
  const [zoneFreeAbove, setZoneFreeAbove] = useState("150");
  const [zoneEta, setZoneEta] = useState("2-4 Business Days");

  const loadZones = useCallback(async () => {
    const res = await fetch("/api/admin/shipping");
    if (res.ok) {
      const data = await res.json();
      setZones(data.zones ?? []);
    }
  }, []);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  useEffect(() => {
    const map: Record<
      string,
      { stock: string; priceUsd: string; salePriceUsd: string }
    > = {};
    for (const p of products) {
      map[p.id] = {
        stock: String(p.stock),
        priceUsd: String(p.priceUsd),
        salePriceUsd: p.salePriceUsd !== null ? String(p.salePriceUsd) : "",
      };
    }
    setEdits(map);
  }, [products]);

  async function saveInventoryRow(id: string) {
    const row = edits[id];
    if (!row) return;
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          stock: Math.max(0, Number(row.stock || 0)),
          priceUsd: Number(row.priceUsd || 1),
          salePriceUsd: row.salePriceUsd.trim()
            ? Number(row.salePriceUsd)
            : null,
        }),
      });
      if (res.ok) {
        notify("Inventory & pricing saved!");
        onReloadProducts();
      } else {
        notify("Invalid stock or price value.", "error");
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleCreateZone(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: zoneName,
        districtsCsv: zoneDistricts,
        feeUsd: Number(zoneFee),
        freeAboveUsd: Number(zoneFreeAbove),
        estimatedDays: zoneEta,
        isActive: true,
        sortOrder: zones.length + 1,
      }),
    });
    if (res.ok) {
      setZoneName("");
      setZoneDistricts("");
      notify("Shipping zone added!");
      loadZones();
    } else {
      notify("Could not add shipping zone.", "error");
    }
  }

  async function toggleZoneActive(zone: ShippingZoneRow) {
    const res = await fetch("/api/admin/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: zone.id, isActive: !zone.isActive }),
    });
    if (res.ok) {
      loadZones();
      notify(`Shipping zone ${!zone.isActive ? "enabled" : "disabled"}.`);
    }
  }

  async function deleteZone(id: string) {
    if (!confirm("Delete this shipping zone?")) return;
    const res = await fetch(`/api/admin/shipping?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      loadZones();
      notify("Shipping zone deleted.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Inventory Quick-Edit */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#040404]">
              <PackageCheck className="h-6 w-6 text-[var(--primary-color)]" />
              Quick Inventory &amp; Pricing Editor
            </h1>
            <p className="text-sm text-[#686666]">
              Update stock counts, regular prices, and sale prices inline without
              leaving the table.
            </p>
          </div>
          <a
            href="/api/admin/export?type=products"
            className="inline-flex items-center gap-2 rounded-md border border-[#d9d9d9] bg-white px-4 py-2 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Products CSV
          </a>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#ececec] bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#ececec] bg-[#fafafa] text-[11px] uppercase text-[#686666]">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Stock Qty</th>
                <th className="px-4 py-3">Regular (৳ BDT)</th>
                <th className="px-4 py-3">Sale (৳ BDT)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f2f2]">
              {products.map((p) => {
                const draft = edits[p.id] || {
                  stock: String(p.stock),
                  priceUsd: String(p.priceUsd),
                  salePriceUsd: p.salePriceUsd ? String(p.salePriceUsd) : "",
                };
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#686666]">
                      {p.sku}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#040404]">
                      {p.name}
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        min="0"
                        value={draft.stock}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, stock: e.target.value },
                          }))
                        }
                        className="h-9 w-20 rounded border border-[#e0e0e0] px-2 text-xs font-semibold"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0.5"
                        value={draft.priceUsd}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, priceUsd: e.target.value },
                          }))
                        }
                        className="h-9 w-24 rounded border border-[#e0e0e0] px-2 text-xs"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={draft.salePriceUsd}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, salePriceUsd: e.target.value },
                          }))
                        }
                        placeholder="—"
                        className="h-9 w-24 rounded border border-[#e0e0e0] px-2 text-xs"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        disabled={savingId === p.id}
                        onClick={() => saveInventoryRow(p.id)}
                        className="inline-flex items-center gap-1 rounded bg-[#040404] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--primary-color)] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {savingId === p.id ? "Saving..." : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shipping Zones Manager */}
      <div className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#040404]">
            <Truck className="h-5 w-5 text-[var(--primary-color)]" />
            Delivery Zones &amp; District Rates
          </h2>
          <p className="text-sm text-[#686666]">
            Define district-wise shipping fees, free-shipping thresholds, and
            delivery ETAs (use * for Nationwide fallback).
          </p>
        </div>

        <form
          onSubmit={handleCreateZone}
          className="grid grid-cols-1 gap-3 rounded-xl border border-[#ececec] bg-white p-5 sm:grid-cols-6"
        >
          <input
            type="text"
            required
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            placeholder="Zone Name (e.g. Dhaka Suburbs)"
            className="h-10 rounded border border-[#e0e0e0] px-3 text-xs sm:col-span-2"
          />
          <input
            type="text"
            required
            value={zoneDistricts}
            onChange={(e) => setZoneDistricts(e.target.value)}
            placeholder="Districts CSV (e.g. Gazipur,Narayanganj or *)"
            className="h-10 rounded border border-[#e0e0e0] px-3 text-xs sm:col-span-2"
          />
          <input
            type="number"
            step="0.5"
            min="0"
            required
            value={zoneFee}
            onChange={(e) => setZoneFee(e.target.value)}
            placeholder="Fee (৳ BDT)"
            className="h-10 rounded border border-[#e0e0e0] px-3 text-xs"
          />
          <input
            type="number"
            step="50"
            min="0"
            required
            value={zoneFreeAbove}
            onChange={(e) => setZoneFreeAbove(e.target.value)}
            placeholder="Free Above (৳ BDT)"
            className="h-10 rounded border border-[#e0e0e0] px-3 text-xs"
          />
          <input
            type="text"
            required
            value={zoneEta}
            onChange={(e) => setZoneEta(e.target.value)}
            placeholder="Estimated Days"
            className="h-10 rounded border border-[#e0e0e0] px-3 text-xs sm:col-span-3"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded bg-[var(--primary-color)] px-4 text-xs font-semibold uppercase text-white sm:col-span-3"
          >
            <Plus className="h-4 w-4" />
            Add Shipping Zone
          </button>
        </form>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {zones.map((z) => (
            <div
              key={z.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#ececec] bg-white p-4"
            >
              <div className="space-y-1 text-xs">
                <p className="text-sm font-bold text-[#040404]">{z.name}</p>
                <p className="text-[#686666]">
                  Districts:{" "}
                  <span className="font-mono text-[#040404]">
                    {z.districtsCsv}
                  </span>
                </p>
                <p className="text-[#686666]">
                  Fee: <strong>${z.feeUsd}</strong> · Free above{" "}
                  <strong>${z.freeAboveUsd}</strong> · ETA:{" "}
                  <strong>{z.estimatedDays}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleZoneActive(z)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    z.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {z.isActive ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteZone(z.id)}
                  aria-label="Delete shipping zone"
                  className="text-[#999] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminReturnsReviewsTab() {
  const { notify } = useStore();
  const [returns, setReturns] = useState<AdminReturnRow[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [returnNotes, setReturnNotes] = useState<Record<string, string>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    const [retRes, revRes] = await Promise.all([
      fetch("/api/admin/returns"),
      fetch("/api/admin/reviews"),
    ]);
    if (retRes.ok) {
      const d = await retRes.json();
      setReturns(d.returns ?? []);
      const nm: Record<string, string> = {};
      for (const r of d.returns ?? []) nm[r.id] = r.adminNote || "";
      setReturnNotes(nm);
    }
    if (revRes.ok) {
      const d = await revRes.json();
      setReviews(d.reviews ?? []);
      const rm: Record<string, string> = {};
      for (const r of d.reviews ?? []) rm[r.id] = r.ownerReply || "";
      setReplyDrafts(rm);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateReturn(id: string, status: AdminReturnRow["status"]) {
    const res = await fetch("/api/admin/returns", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        adminNote: returnNotes[id] ?? "",
      }),
    });
    if (res.ok) {
      notify(`Return marked ${status}`);
      loadData();
    } else {
      notify("Failed to update return.", "error");
    }
  }

  async function updateReview(
    id: string,
    payload: { isApproved?: boolean; ownerReply?: string | null }
  ) {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      notify("Review updated!");
      loadData();
    } else {
      notify("Failed to update review.", "error");
    }
  }

  async function deleteReview(id: string) {
    if (!confirm("Delete this customer review?")) return;
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Review deleted.");
      loadData();
    }
  }

  return (
    <div className="space-y-8">
      {/* Returns & Refunds */}
      <div className="space-y-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#040404]">
            <RotateCcw className="h-6 w-6 text-[var(--primary-color)]" />
            Order Returns &amp; Refunds
          </h1>
          <p className="text-sm text-[#686666]">
            Approve, complete, or reject customer return requests with timeline
            audit notes.
          </p>
        </div>

        {returns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-white p-8 text-center text-sm text-[#686666]">
            No return requests submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {returns.map((ret) => (
              <div
                key={ret.id}
                className="rounded-xl border border-[#ececec] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#040404]">
                      {ret.returnNumber} · Order #{ret.order.orderNumber} (
                      {formatMoney(ret.refundUsd, "BDT", ret.order.exchangeRate)}
                      )
                    </p>
                    <p className="mt-0.5 text-xs text-[#686666]">
                      {ret.customerName} ({ret.customerEmail}) · Reason:{" "}
                      <strong>{ret.reason}</strong>
                    </p>
                    {ret.notes && (
                      <p className="mt-1 text-xs text-[#444]">
                        Customer note: {ret.notes}
                      </p>
                    )}
                  </div>
                  <select
                    value={ret.status}
                    onChange={(e) =>
                      updateReturn(
                        ret.id,
                        e.target.value as AdminReturnRow["status"]
                      )
                    }
                    className="h-9 rounded border border-[#e0e0e0] px-2.5 text-xs font-bold"
                  >
                    {["PENDING", "APPROVED", "COMPLETED", "REJECTED"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={returnNotes[ret.id] || ""}
                    onChange={(e) =>
                      setReturnNotes((prev) => ({
                        ...prev,
                        [ret.id]: e.target.value,
                      }))
                    }
                    placeholder="Admin resolution / refund reference note..."
                    className="h-9 flex-1 rounded border border-[#e0e0e0] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => updateReturn(ret.id, ret.status)}
                    className="rounded bg-[#040404] px-3.5 text-xs font-semibold text-white hover:bg-[var(--primary-color)]"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews Moderation & Owner Replies */}
      <div className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#040404]">
            <MessageSquareReply className="h-5 w-5 text-[var(--primary-color)]" />
            Product Reviews &amp; Owner Replies
          </h2>
          <p className="text-sm text-[#686666]">
            Moderate customer ratings and post official store replies visible on
            product pages.
          </p>
        </div>

        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-[#ececec] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#040404]">
                      {rev.authorName}
                    </span>
                    <span className="text-xs text-[#686666]">
                      on <strong>{rev.product.name}</strong>
                    </span>
                    <span className="flex items-center">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#444444]">
                    {rev.comment}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateReview(rev.id, { isApproved: !rev.isApproved })
                    }
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      rev.isApproved
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {rev.isApproved ? "Approved" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReview(rev.id)}
                    aria-label="Delete review"
                    className="text-[#999] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[rev.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [rev.id]: e.target.value,
                    }))
                  }
                  placeholder="Write an official store reply..."
                  className="h-9 flex-1 rounded border border-[#e0e0e0] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateReview(rev.id, { ownerReply: replyDrafts[rev.id] || "" })
                  }
                  className="rounded bg-[var(--primary-color)] px-4 text-xs font-semibold text-white"
                >
                  Save Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
