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
    { key: "all", label: "All pieces" },
    { key: "winter-hoodies", label: "Winter & hoodies" },
    { key: "tees", label: "Acid wash & tees" },
    { key: "sweatpants-trousers", label: "Piphen & bottoms" },
    { key: "shirts-polos", label: "Shirts & polos" },
  ];

  const filtered = useMemo(() => {
    let list = products;
    if (activeTab === "winter-hoodies") {
      list = products.filter(
        (p) =>
          p.categorySlug.includes("winter") || p.categorySlug.includes("hoodie")
      );
    } else if (activeTab === "tees") {
      list = products.filter((p) => p.categorySlug.includes("tee"));
    } else if (activeTab === "sweatpants-trousers") {
      list = products.filter(
        (p) =>
          p.categorySlug.includes("sweatpants") ||
          p.categorySlug.includes("trousers")
      );
    } else if (activeTab === "shirts-polos") {
      list = products.filter((p) => p.categorySlug.includes("shirts"));
    }
    return list.slice(0, 8);
  }, [products, activeTab]);

  return (
    <section className="border-t border-[#1f1b16]/6 bg-white py-16">
      <div className="velora-container">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#576335]">Catalog</p>
            <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
              New season streetwear lineup
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#1f1b16]/10 bg-[#f7f4ee] p-1">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`h-8 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? "bg-[#576335] text-[#efe9de]"
                        : "text-[#5e554a] hover:text-[#1f1b16]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/shop"
              className="ml-2 inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#576335] hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
            </Link>
          </div>
        </div>

        <div
          className={`grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 ${colsClass}`}
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
