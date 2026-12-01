"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeftRight, ShoppingCart, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Breadcrumb } from "@/components/Breadcrumb";
import type { ProductDTO } from "@/lib/types";

export default function ComparePage() {
  const { compareIds, toggleCompare, addToCart, formatPrice } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (compareIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/products?ids=${encodeURIComponent(compareIds.join(","))}&limit=10`)
      .then((r) => r.json())
      .then((d) => setProducts(d.items ?? []))
      .finally(() => setLoading(false));
  }, [compareIds]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Compare Products" />
        <section className="py-12">
          <div className="velora-container">
            {loading ? (
              <div className="h-64 animate-pulse rounded-lg bg-[#f6f6f6]" />
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] py-20 text-center">
                <ArrowLeftRight className="mx-auto mb-3 h-10 w-10 text-[#999999]" />
                <h2 className="text-xl font-bold text-[#040404]">
                  No products selected to compare
                </h2>
                <p className="mt-1 text-sm text-[#686666]">
                  Click the compare icon on any product card to compare specs side by side.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-block rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase text-white"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[#ececec]">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <tbody className="divide-y divide-[#ececec]">
                    <tr>
                      <th className="w-44 bg-[#f8f8f8] p-4 font-semibold">
                        Product
                      </th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4 align-top">
                          <div className="relative rounded-md bg-[#f6f6f6] p-4">
                            <button
                              type="button"
                              onClick={() => toggleCompare(p)}
                              className="absolute right-2 top-2 rounded bg-white p-1.5 text-[#686666] shadow-sm hover:text-red-600"
                              title="Remove"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            <img
                              src={p.primaryImage}
                              alt={p.name}
                              className="mx-auto h-36 object-contain"
                            />
                          </div>
                          <Link
                            href={`/product/${p.slug}`}
                            className="mt-3 block font-semibold text-[#040404] hover:text-[var(--primary-color)]"
                          >
                            {p.name}
                          </Link>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#f8f8f8] p-4 font-semibold">Price</th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4 font-bold text-[var(--primary-color)]">
                          {formatPrice(p.salePriceUsd ?? p.priceUsd)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#f8f8f8] p-4 font-semibold">Category</th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4 text-[#686666]">
                          {p.categoryName}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#f8f8f8] p-4 font-semibold">Availability</th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4">
                          {p.stock > 0 ? (
                            <span className="font-semibold text-emerald-700">
                              In Stock ({p.stock})
                            </span>
                          ) : (
                            <span className="font-semibold text-red-600">
                              Out of Stock
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#f8f8f8] p-4 font-semibold">Rating</th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4 text-[#686666]">
                          {p.reviewAvg} / 5 ({p.reviewCount} reviews)
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#f8f8f8] p-4 font-semibold">Action</th>
                      {products.map((p) => (
                        <td key={p.id} className="p-4">
                          <button
                            type="button"
                            disabled={p.stock <= 0}
                            onClick={() => addToCart(p, 1)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white hover:bg-[var(--primary-color)] disabled:bg-neutral-300"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Add to Cart
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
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
