"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, LayoutGrid, List, RotateCcw, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

interface BrandOption {
  id: string;
  name: string;
  slug: string;
}

export function ShopClient({
  categories,
  brands,
  initialProducts,
  initialTotal,
}: {
  categories: CategoryDTO[];
  brands: BrandOption[];
  initialProducts: ProductDTO[];
  initialTotal: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formatPrice, settings } = useStore();
  const to = settings.themeOptions;
  const pageSize = to.productsPerPage || 15;

  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [layout, setLayout] = useState<"grid" | "list">(
    to.defaultProductLayout || "grid"
  );
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const filter = searchParams.get("filter") || "all";
  const sort = searchParams.get("sort") || "latest";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 2500);
  const size = searchParams.get("size") || "";
  const color = searchParams.get("color") || "";
  const tag = searchParams.get("tag") || "";
  const inStock = searchParams.get("inStock") === "1";
  const page = Number(searchParams.get("page") || 1);

  const [priceSlider, setPriceSlider] = useState(maxPrice);

  useEffect(() => {
    setLayout(to.defaultProductLayout || "grid");
  }, [to.defaultProductLayout]);

  useEffect(() => {
    setPriceSlider(maxPrice);
  }, [maxPrice]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category) params.set("category", category);
        if (brand) params.set("brand", brand);
        if (filter && filter !== "all") params.set("filter", filter);
        if (sort) params.set("sort", sort);
        if (minPrice > 0) params.set("minPrice", String(minPrice));
        if (maxPrice < 2500) params.set("maxPrice", String(maxPrice));
        if (size) params.set("size", size);
        if (color) params.set("color", color);
        if (tag) params.set("tag", tag);
        if (inStock) params.set("inStock", "1");
        params.set("page", String(page));
        params.set("limit", String(pageSize));

        const res = await fetch(`/api/products?${params.toString()}`);
        if (res.ok && !ignore) {
          const data = await res.json();
          setProducts(data.items ?? []);
          setTotal(data.total ?? 0);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [q, category, brand, filter, sort, minPrice, maxPrice, size, color, tag, inStock, page, pageSize]);

  function updateQuery(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function resetAll() {
    router.push("/shop");
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const shopGridCols =
    to.productsPerRow === 3
      ? "xl:grid-cols-3"
      : to.productsPerRow === 5
      ? "xl:grid-cols-5"
      : "xl:grid-cols-4";

  const filterSidebar = (
    <div className="space-y-7">
      {/* Quick Collections */}
      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Collections
        </h3>
        <div className="space-y-1.5 text-sm">
          {[
            { key: "all", label: "All Products" },
            { key: "featured", label: "Featured Picks" },
            { key: "on-sale", label: "On Sale / Flash Deals" },
            { key: "trending", label: "Trending Now" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                updateQuery({ filter: item.key === "all" ? null : item.key });
                setMobileFilterOpen(false);
              }}
              className={`block w-full rounded px-2.5 py-1.5 text-left transition ${
                filter === item.key
                  ? "bg-[var(--primary-color)]/10 font-semibold text-[var(--primary-color)]"
                  : "text-[#686666] hover:bg-[#f8f8f8] hover:text-[#040404]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="border-t border-[#ececec] pt-6">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Categories
        </h3>
        <div className="space-y-1.5 text-sm">
          <button
            type="button"
            onClick={() => {
              updateQuery({ category: null });
              setMobileFilterOpen(false);
            }}
            className={`block w-full rounded px-2.5 py-1.5 text-left transition ${
              !category
                ? "bg-[var(--primary-color)]/10 font-semibold text-[var(--primary-color)]"
                : "text-[#686666] hover:bg-[#f8f8f8]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                updateQuery({ category: cat.slug });
                setMobileFilterOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left transition ${
                category === cat.slug
                  ? "bg-[var(--primary-color)]/10 font-semibold text-[var(--primary-color)]"
                  : "text-[#686666] hover:bg-[#f8f8f8] hover:text-[#040404]"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-[#999999]">{cat.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#ececec] pt-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#040404]">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-[var(--primary-color)]">
            {formatPrice(priceSlider)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={2500}
          step={100}
          value={Math.min(2500, Math.max(500, priceSlider))}
          onChange={(e) => setPriceSlider(Number(e.target.value))}
          onMouseUp={() =>
            updateQuery({ maxPrice: priceSlider >= 2500 ? null : String(priceSlider) })
          }
          onTouchEnd={() =>
            updateQuery({ maxPrice: priceSlider >= 2500 ? null : String(priceSlider) })
          }
          className="w-full accent-[var(--primary-color)]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[#999999]">
          <span>{formatPrice(500)}</span>
          <span>{formatPrice(2500)}+</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[
            { label: "Under ৳700", min: null, max: "700" },
            { label: "৳700–৳1,200", min: "700", max: "1200" },
            { label: "৳1,200+", min: "1200", max: null },
          ].map((preset) => {
            const active =
              (minPrice ? String(minPrice) : null) === preset.min &&
              (maxPrice < 2500 ? String(maxPrice) : null) === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  updateQuery({
                    minPrice: active ? null : preset.min,
                    maxPrice: active ? null : preset.max,
                  });
                  setMobileFilterOpen(false);
                }}
                className={`rounded border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#576335] bg-[#576335] text-white"
                    : "border-[#e5e5e5] bg-[#f8f8f8] text-[#555555] hover:border-[#576335]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Filter (Habbito M–XXL) */}
      <div className="border-t border-[#ececec] pt-6">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Streetwear Size
        </h3>
        <div className="flex flex-wrap gap-2">
          {["M", "L", "XL", "XXL"].map((sz) => {
            const active = size === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  updateQuery({ size: active ? null : sz });
                  setMobileFilterOpen(false);
                }}
                className={`min-w-[42px] rounded-md border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                    : "border-[#e2ddd1] bg-white text-[#181a15] hover:border-[#576335]"
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Swatch Filter */}
      <div className="border-t border-[#ececec] pt-6">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Color Tone
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { name: "Black", hex: "#141414" },
            { name: "Charcoal", hex: "#353638" },
            { name: "Navy", hex: "#1e293b" },
            { name: "Olive", hex: "#576335" },
            { name: "Maroon", hex: "#5a1a22" },
            { name: "White", hex: "#f5f5f3" },
            { name: "Beige", hex: "#d4c4a8" },
          ].map((c) => {
            const active = color.toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  updateQuery({ color: active ? null : c.name });
                  setMobileFilterOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#576335] bg-[#576335] text-white"
                    : "border-[#e2ddd1] bg-white text-[#181a15] hover:border-[#576335]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Tags */}
      <div className="border-t border-[#ececec] pt-6">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Style Tags
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            "acid-wash",
            "winter-drop",
            "piphen",
            "combo",
            "oversized",
            "cuban-shirt",
            "new-arrival",
          ].map((tg) => {
            const active = tag === tg;
            return (
              <button
                key={tg}
                type="button"
                onClick={() => {
                  updateQuery({ tag: active ? null : tg });
                  setMobileFilterOpen(false);
                }}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#181a15] bg-[#181a15] text-[#e6dfd3]"
                    : "border-[#e7e7e7] bg-[#fafafa] text-[#666666] hover:border-[#576335]"
                }`}
              >
                #{tg}
              </button>
            );
          })}
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#040404]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => {
              updateQuery({ inStock: e.target.checked ? "1" : null });
              setMobileFilterOpen(false);
            }}
            className="accent-[var(--primary-color)]"
          />
          <span>In Stock Ready to Ship Only</span>
        </label>
      </div>

      {/* Brands */}
      <div className="border-t border-[#ececec] pt-6">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
          Brands
        </h3>
        <div className="space-y-1.5 text-sm">
          <button
            type="button"
            onClick={() => updateQuery({ brand: null })}
            className={`block w-full rounded px-2.5 py-1.5 text-left transition ${
              !brand
                ? "bg-[var(--primary-color)]/10 font-semibold text-[var(--primary-color)]"
                : "text-[#686666] hover:bg-[#f8f8f8]"
            }`}
          >
            All Makers
          </button>
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => updateQuery({ brand: b.slug })}
              className={`block w-full rounded px-2.5 py-1.5 text-left transition ${
                brand === b.slug
                  ? "bg-[var(--primary-color)]/10 font-semibold text-[var(--primary-color)]"
                  : "text-[#686666] hover:bg-[#f8f8f8] hover:text-[#040404]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {(q || category || brand || size || color || tag || inStock || minPrice > 0 || filter !== "all" || maxPrice < 2500) && (
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#e7e7e7] py-2.5 text-xs font-semibold uppercase tracking-wide text-[#040404] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <section className="py-12">
      <div className="velora-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside
            className={`hidden lg:col-span-3 lg:block ${
              to.shopSidebarLayout === "right" ? "lg:order-2" : ""
            }`}
          >
            {filterSidebar}
          </aside>

          {/* Main Grid */}
          <div
            className={`lg:col-span-9 ${
              to.shopSidebarLayout === "right" ? "lg:order-1" : ""
            }`}
          >
            {/* Toolbar */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#ececec] pb-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="inline-flex items-center gap-2 rounded-md border border-[#e7e7e7] px-3.5 py-2 text-xs font-semibold uppercase text-[#040404] lg:hidden"
                >
                  <Filter className="h-3.5 w-3.5" />
                  Filters
                </button>
                <p className="text-sm text-[#686666]">
                  <strong className="text-[#040404]">{total}</strong> Products found
                  {q && (
                    <span>
                      {" "}
                      for &ldquo;<strong className="text-[#040404]">{q}</strong>&rdquo;
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => updateQuery({ sort: e.target.value })}
                  className="h-10 rounded-md border border-[#e7e7e7] bg-white px-3 text-sm text-[#040404] focus:border-[var(--primary-color)] focus:outline-none"
                >
                  <option value="latest">Sort by: Latest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="name-asc">Alphabetical (A-Z)</option>
                </select>

                <div className="flex items-center rounded-md border border-[#e7e7e7] p-0.5">
                  <button
                    type="button"
                    onClick={() => setLayout("grid")}
                    className={`rounded p-2 transition ${
                      layout === "grid"
                        ? "bg-[var(--primary-color)] text-white"
                        : "text-[#686666] hover:text-[#040404]"
                    }`}
                    title="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout("list")}
                    className={`rounded p-2 transition ${
                      layout === "list"
                        ? "bg-[var(--primary-color)] text-white"
                        : "text-[#686666] hover:text-[#040404]"
                    }`}
                    title="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-md bg-[#f6f6f6]"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] py-16 text-center">
                <p className="text-lg font-semibold text-[#040404]">
                  No products matched your filters
                </p>
                <p className="mt-1 text-sm text-[#686666]">
                  Try clearing some filters or browsing all collections.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Show All Products
                </button>
              </div>
            ) : layout === "grid" ? (
              <div
                className={`grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 ${shopGridCols}`}
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} layout="grid" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} layout="list" />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pNum = idx + 1;
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => updateQuery({ page: String(pNum) })}
                      className={`h-10 w-10 rounded-md border text-sm font-semibold transition ${
                        pNum === page
                          ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                          : "border-[#e7e7e7] text-[#040404] hover:border-[#040404]"
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[85] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-[#ececec] pb-3">
              <h2 className="text-base font-bold">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded p-1 text-[#686666]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </section>
  );
}
