"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { ProductDTO } from "@/lib/types";

const RECENT_KEY = "velora_recent_products_v1";

export function recordRecentlyViewed(productId: string) {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...list.filter((id) => id !== productId)].slice(
      0,
      8
    );
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function RecentlyViewedStrip({
  excludeId,
}: {
  excludeId?: string;
}) {
  const [products, setProducts] = useState<ProductDTO[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      const ids = list.filter((id) => id !== excludeId).slice(0, 5);
      if (ids.length === 0) return;

      fetch(`/api/products?ids=${encodeURIComponent(ids.join(","))}&limit=5`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.items?.length) setProducts(d.items);
        })
        .catch(() => {});
    } catch {
      // ignore
    }
  }, [excludeId]);

  if (products.length === 0) return null;

  return (
    <section className="border-t border-[#ececec] py-12">
      <div className="velora-container">
        <h2 className="mb-7 text-2xl font-semibold text-[#040404]">
          Recently{" "}
          <span className="font-light text-[var(--primary-color)]">
            Viewed
          </span>
        </h2>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
