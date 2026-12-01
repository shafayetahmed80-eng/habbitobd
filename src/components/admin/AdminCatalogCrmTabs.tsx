"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FileSpreadsheet,
  HelpCircle,
  ImagePlus,
  Layers,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/currency";

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  _count?: { products: number };
}

interface FaqRow {
  id: string;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
}

interface GalleryRow {
  id: string;
  imageUrl: string;
  caption: string;
  linkUrl: string;
  sortOrder: number;
}

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  createdAt: string;
  ordersCount: number;
  addressesCount: number;
  reviewsCount: number;
  totalSpentUsd: number;
}

export function AdminBrandsFaqsGalleryTab({
  onProductsImported,
}: {
  onProductsImported: () => void;
}) {
  const { notify } = useStore();
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [gallery, setGallery] = useState<GalleryRow[]>([]);

  const [brandName, setBrandName] = useState("");
  const [brandWebsite, setBrandWebsite] = useState("");

  const [faqCategory, setFaqCategory] = useState("Shipping & Orders");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const [galImageUrl, setGalImageUrl] = useState("/images/blog/blog-1.svg");
  const [galCaption, setGalCaption] = useState("");
  const [galLinkUrl, setGalLinkUrl] = useState("/shop");

  const [csvText, setCsvText] = useState(
    "sku,name,categorySlug,priceUsd,salePriceUsd,stock\n"
  );
  const [importing, setImporting] = useState(false);

  const loadData = useCallback(async () => {
    const [bRes, fRes, gRes] = await Promise.all([
      fetch("/api/admin/brands"),
      fetch("/api/admin/faqs"),
      fetch("/api/admin/gallery"),
    ]);
    if (bRes.ok) setBrands((await bRes.json()).brands ?? []);
    if (fRes.ok) setFaqs((await fRes.json()).faqs ?? []);
    if (gRes.ok) setGallery((await gRes.json()).items ?? []);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function addBrand(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: brandName,
        website: brandWebsite || null,
      }),
    });
    if (res.ok) {
      setBrandName("");
      setBrandWebsite("");
      notify("Brand added!");
      loadData();
    } else {
      notify("Could not add brand.", "error");
    }
  }

  async function deleteBrand(id: string) {
    if (!confirm("Delete this brand?")) return;
    const res = await fetch(`/api/admin/brands?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      loadData();
      notify("Brand deleted.");
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: faqCategory,
        question: faqQuestion,
        answer: faqAnswer,
        sortOrder: faqs.length + 1,
      }),
    });
    if (res.ok) {
      setFaqQuestion("");
      setFaqAnswer("");
      notify("FAQ added!");
      loadData();
    }
  }

  async function deleteFaq(id: string) {
    const res = await fetch(`/api/admin/faqs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      loadData();
      notify("FAQ removed.");
    }
  }

  async function uploadGalleryPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setGalImageUrl(data.url);
      notify("Gallery image uploaded!");
    }
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageUrl: galImageUrl,
        caption: galCaption,
        linkUrl: galLinkUrl || "/shop",
        sortOrder: gallery.length + 1,
      }),
    });
    if (res.ok) {
      setGalCaption("");
      notify("Lookbook item added!");
      loadData();
    }
  }

  async function deleteGalleryItem(id: string) {
    const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      loadData();
      notify("Lookbook item removed.");
    }
  }

  async function handleCsvImport(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    try {
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvText }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(`Imported CSV: ${data.created} created, ${data.updated} updated`);
        onProductsImported();
      } else {
        notify(data.error || "CSV import failed.", "error");
      }
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Brands & Bulk CSV Import */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#ececec] bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#040404]">
            <Layers className="h-5 w-5 text-[var(--primary-color)]" />
            Brands &amp; Partner Makers ({brands.length})
          </h2>
          <form onSubmit={addBrand} className="mb-4 flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Brand / Studio Name *"
              className="h-9 flex-1 rounded border border-[#e0e0e0] px-3 text-xs"
            />
            <input
              type="text"
              value={brandWebsite}
              onChange={(e) => setBrandWebsite(e.target.value)}
              placeholder="Website (optional)"
              className="h-9 flex-1 rounded border border-[#e0e0e0] px-3 text-xs"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded bg-[var(--primary-color)] px-3.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>
          <div className="divide-y divide-[#f2f2f2] text-xs">
            {brands.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <span className="font-bold text-[#040404]">{b.name}</span>{" "}
                  <span className="text-[#888]">
                    ({b._count?.products ?? 0} products)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBrand(b.id)}
                  className="text-[#999] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CSV Product Importer */}
        <div className="rounded-xl border border-[#ececec] bg-white p-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-[#040404]">
            <FileSpreadsheet className="h-5 w-5 text-[var(--primary-color)]" />
            Bulk Product CSV Import
          </h2>
          <p className="mb-3 text-xs text-[#686666]">
            Paste CSV rows with columns:{" "}
            <code className="rounded bg-[#f6f6f6] px-1">
              sku,name,categorySlug,priceBdt,salePriceBdt,stock
            </code>
          </p>
          <form onSubmit={handleCsvImport} className="space-y-3">
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded border border-[#e0e0e0] bg-[#fafafa] p-3 font-mono text-xs"
            />
            <button
              type="submit"
              disabled={importing}
              className="rounded-md bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white hover:bg-[var(--primary-color)]"
            >
              {importing ? "Importing..." : "Import / Upsert CSV"}
            </button>
          </form>
        </div>
      </div>

      {/* Lookbook Gallery Manager */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#040404]">
          <ImagePlus className="h-5 w-5 text-[var(--primary-color)]" />
          Lookbook Gallery Photos ({gallery.length})
        </h2>
        <form
          onSubmit={addGalleryItem}
          className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={galImageUrl}
              onChange={(e) => setGalImageUrl(e.target.value)}
              placeholder="Image URL *"
              className="h-9 flex-1 rounded border border-[#e0e0e0] px-2.5 text-xs"
            />
            <label className="flex h-9 cursor-pointer items-center gap-1 rounded border border-[#e0e0e0] px-2.5 text-xs font-semibold hover:bg-[#f8f8f8]">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                onChange={uploadGalleryPhoto}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            required
            value={galCaption}
            onChange={(e) => setGalCaption(e.target.value)}
            placeholder="Caption *"
            className="h-9 rounded border border-[#e0e0e0] px-3 text-xs"
          />
          <input
            type="text"
            value={galLinkUrl}
            onChange={(e) => setGalLinkUrl(e.target.value)}
            placeholder="Link (/shop or /product/...)"
            className="h-9 rounded border border-[#e0e0e0] px-3 text-xs"
          />
          <button
            type="submit"
            className="h-9 rounded bg-[var(--primary-color)] px-4 text-xs font-semibold uppercase text-white"
          >
            Add Lookbook Photo
          </button>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {gallery.map((g) => (
            <div
              key={g.id}
              className="overflow-hidden rounded-lg border border-[#e5e5e5] bg-[#fafafa]"
            >
              <img
                src={g.imageUrl}
                alt={g.caption}
                className="h-24 w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-2 text-[11px]">
                <span className="truncate font-medium text-[#040404]">
                  {g.caption}
                </span>
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(g.id)}
                  className="shrink-0 text-[#999] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs CRUD */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#040404]">
          <HelpCircle className="h-5 w-5 text-[var(--primary-color)]" />
          Store FAQs ({faqs.length})
        </h2>
        <form onSubmit={addFaq} className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={faqCategory}
            onChange={(e) => setFaqCategory(e.target.value)}
            placeholder="Category *"
            className="h-9 rounded border border-[#e0e0e0] px-3 text-xs"
          />
          <input
            type="text"
            required
            value={faqQuestion}
            onChange={(e) => setFaqQuestion(e.target.value)}
            placeholder="Question *"
            className="h-9 rounded border border-[#e0e0e0] px-3 text-xs sm:col-span-2"
          />
          <input
            type="text"
            required
            value={faqAnswer}
            onChange={(e) => setFaqAnswer(e.target.value)}
            placeholder="Answer *"
            className="h-9 rounded border border-[#e0e0e0] px-3 text-xs sm:col-span-2"
          />
          <button
            type="submit"
            className="h-9 rounded bg-[#040404] px-4 text-xs font-semibold uppercase text-white hover:bg-[var(--primary-color)]"
          >
            Add FAQ
          </button>
        </form>
        <div className="space-y-2.5">
          {faqs.map((f) => (
            <div
              key={f.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[#ececec] p-3.5 text-xs"
            >
              <div>
                <span className="rounded bg-[#f3eee7] px-2 py-0.5 text-[10px] font-bold text-[#040404]">
                  {f.category}
                </span>
                <p className="mt-1 font-bold text-[#040404]">{f.question}</p>
                <p className="mt-0.5 text-[#686666]">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteFaq(f.id)}
                className="shrink-0 text-[#999] hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AbandonedCartRow {
  id: string;
  sessionEmail: string;
  customerName: string | null;
  customerPhone: string | null;
  subtotalUsd: number;
  itemCount: number;
  updatedAt: string;
}

export function AdminCustomersTab({ usdToBdtRate }: { usdToBdtRate: number }) {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [abandoned, setAbandoned] = useState<AbandonedCartRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => (r.ok ? r.json() : { customers: [] }))
      .then((d) => setCustomers(d.customers ?? []));
    fetch("/api/abandoned-carts")
      .then((r) => (r.ok ? r.json() : { carts: [] }))
      .then((d) => setAbandoned(d.carts ?? []));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#040404]">
          <Users className="h-6 w-6 text-[var(--primary-color)]" />
          Customer Directory ({customers.length})
        </h1>
        <p className="text-sm text-[#686666]">
          Registered storefront customers, lifetime spending, saved addresses, and
          engagement summary.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#ececec] bg-white">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-[#ececec] bg-[#fafafa] text-[11px] uppercase text-[#686666]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Addresses</th>
              <th className="px-4 py-3">Reviews</th>
              <th className="px-4 py-3 text-right">Lifetime Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f2f2f2]">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {c.avatar ? (
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-color)]/15 text-xs font-bold text-[var(--primary-color)]">
                        {c.name[0]?.toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-[#040404]">{c.name}</p>
                      <p className="text-[11px] text-[#888]">
                        Joined {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-[#686666]">
                  <p>{c.email}</p>
                  <p>{c.phone || "—"}</p>
                </td>
                <td className="px-4 py-3 font-semibold">{c.ordersCount}</td>
                <td className="px-4 py-3">{c.addressesCount}</td>
                <td className="px-4 py-3">{c.reviewsCount}</td>
                <td className="px-4 py-3 text-right font-bold text-[var(--primary-color)]">
                  {formatMoney(c.totalSpentUsd, "BDT", usdToBdtRate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Abandoned Cart Recovery Leads */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <h2 className="text-lg font-bold text-[#040404]">
          Abandoned Cart Recovery Leads ({abandoned.length})
        </h2>
        <p className="mb-4 text-xs text-[#686666]">
          Live bags saved by signed-in shoppers or checkout visitors who have not placed their order yet.
        </p>
        {abandoned.length === 0 ? (
          <p className="text-xs text-[#888]">No unrecovered abandoned carts recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {abandoned.map((cart) => (
              <div
                key={cart.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ececec] bg-[#fafafa] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#040404]">
                    {cart.customerName || cart.sessionEmail}{" "}
                    <span className="font-normal text-[#686666]">
                      ({cart.sessionEmail})
                    </span>
                  </p>
                  <p className="mt-0.5 text-[#686666]">
                    {cart.itemCount} items · Updated{" "}
                    {new Date(cart.updatedAt).toLocaleString()}
                    {cart.customerPhone ? ` · Phone: ${cart.customerPhone}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#576335]">
                    {formatMoney(cart.subtotalUsd, "BDT", usdToBdtRate)}
                  </span>
                  <a
                    href={`mailto:${cart.sessionEmail}?subject=${encodeURIComponent(
                      "Complete your Habbito order (Code HABBITO10)"
                    )}`}
                    className="rounded bg-[#040404] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[var(--primary-color)]"
                  >
                    Email Reminder
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
