"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Heart, Share2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ProductCard } from "@/components/ProductCard";
import type { ProductDTO } from "@/lib/types";

function WishlistInner() {
  const searchParams = useSearchParams();
  const sharedParam = searchParams.get("ids") || "";
  const isSharedView = sharedParam.trim().length > 0;

  const { wishlistIds, toggleWishlist, isInWishlist, notify } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const activeIds = useMemo(() => {
    if (isSharedView) {
      return sharedParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return wishlistIds;
  }, [isSharedView, sharedParam, wishlistIds]);

  useEffect(() => {
    if (activeIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/products?ids=${encodeURIComponent(activeIds.join(","))}&limit=48`)
      .then((r) => r.json())
      .then((d) => setProducts(d.items ?? []))
      .finally(() => setLoading(false));
  }, [activeIds]);

  async function handleCopyShareLink() {
    if (wishlistIds.length === 0) return;
    const url = `${window.location.origin}/wishlist?ids=${encodeURIComponent(
      wishlistIds.join(",")
    )}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    notify("Shareable wishlist link copied!");
    setTimeout(() => setCopied(false), 2500);
  }

  function handleSaveSharedAll() {
    let added = 0;
    for (const p of products) {
      if (!isInWishlist(p.id)) {
        toggleWishlist(p);
        added++;
      }
    }
    notify(
      added > 0
        ? `Added ${added} item(s) to your wishlist!`
        : "All shared items are already in your wishlist."
    );
  }

  return (
    <section className="py-12">
      <div className="velora-container">
        {products.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ececec] bg-[#f8f8f8] px-5 py-3.5">
            <div>
              <p className="text-sm font-bold text-[#040404]">
                {isSharedView
                  ? `Shared Wishlist (${products.length} items)`
                  : `Saved Wishlist (${products.length} items)`}
              </p>
              <p className="text-xs text-[#686666]">
                {isSharedView
                  ? "Someone shared these curated pieces with you."
                  : "Copy your public link to share this list with friends or family."}
              </p>
            </div>
            {isSharedView ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveSharedAll}
                  className="rounded-md bg-[var(--primary-color)] px-4 py-2 text-xs font-semibold uppercase text-white"
                >
                  Save All to My Wishlist
                </button>
                <Link
                  href="/wishlist"
                  className="rounded-md border border-[#d9d9d9] bg-white px-4 py-2 text-xs font-semibold text-[#040404]"
                >
                  My Wishlist
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-2 rounded-md bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white transition hover:bg-[var(--primary-color)]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                {copied ? "Link Copied" : "Share Wishlist Link"}
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-md bg-[#f6f6f6]"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] py-20 text-center">
            <Heart className="mx-auto mb-3 h-10 w-10 text-[#999999]" />
            <h2 className="text-xl font-bold text-[#040404]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-sm text-[#686666]">
              Save favorite items while browsing to revisit them anytime.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
            >
              Explore Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function WishlistPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Wishlist" />
        <Suspense
          fallback={
            <div className="velora-container py-12">
              <div className="h-72 animate-pulse rounded-md bg-[#f6f6f6]" />
            </div>
          }
        >
          <WishlistInner />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
    </div>
  );
}
