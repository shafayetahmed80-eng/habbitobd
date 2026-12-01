"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

type CollectionFilter =
  | "all"
  | "winter-hoodies"
  | "tees"
  | "sweatpants-trousers"
  | "shirts-polos";

export function PopularProductsSection({
  products,
}: {
  products: ProductDTO[];
}) {
  const { settings } = useStore();
  const [activeTab, setActiveTab] = useState<CollectionFilter>("all");

  const colsClass =
    settings.themeOptions.productsPerRow === 3
      ? "xl:grid-cols-3"
      : settings.themeOptions.productsPerRow === 4
      ? "xl:grid-cols-4"
      : "xl:grid-cols-5";

  const tabs: { key: CollectionFilter; label: string }[] = [
    { key: "all", label: "All Pieces" },
    { key: "winter-hoodies", label: "Winter & Hoodies" },
    { key: "tees", label: "Acid Wash & Tees" },
    { key: "sweatpants-trousers", label: "Piphen & Bottoms" },
    { key: "shirts-polos", label: "Shirts & Polos" },
  ];

  const filtered = useMemo(() => {
    let list = products;
    if (activeTab === "winter-hoodies") {
      list = products.filter((p) => p.categorySlug.includes("winter") || p.categorySlug.includes("hoodie"));
    } else if (activeTab === "tees") {
      list = products.filter((p) => p.categorySlug.includes("tee"));
    } else if (activeTab === "sweatpants-trousers") {
      list = products.filter((p) => p.categorySlug.includes("sweatpants") || p.categorySlug.includes("trousers"));
    } else if (activeTab === "shirts-polos") {
      list = products.filter((p) => p.categorySlug.includes("shirts"));
    }
    return list.slice(0, 8);
  }, [products, activeTab]);

  return (
    <section className="py-14 bg-white">
      <div className="velora-container">
        <div className="mb-9 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
              <span className="h-px w-6 bg-[#c99a63]" />
              <span>CURATED CATALOG</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
              NEW SEASON{" "}
              <span className="font-light italic text-[#576335]">
                STREETWEAR LINEUP
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                      : "border-[#e2ddd1] bg-[#f7f5f0] text-[#181a15] hover:border-[#576335]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <Link
              href="/shop"
              className="ml-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#576335] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          className={`grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 ${colsClass}`}
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
