"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Database,
  Download,
  ExternalLink,
  FileText,
  Flame,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquareReply,
  Package,
  Plus,
  Printer,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  Upload,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/currency";
import type { ProductDTO, StoreSettingDTO } from "@/lib/types";
import { AdminBannersTab, AdminContentTab } from "./AdminCmsTabs";
import { AdminSystemTab } from "./AdminSystemTab";
import {
  AdminInventoryShippingTab,
  AdminReturnsReviewsTab,
} from "./AdminEcommerceTabs";
import { AdminThemeSettingsTab } from "./AdminThemeSettingsTab";
import {
  AdminBrandsFaqsGalleryTab,
  AdminCustomersTab,
} from "./AdminCatalogCrmTabs";

type AdminTab =
  | "overview"
  | "products"
  | "inventory"
  | "orders"
  | "returns"
  | "catalog"
  | "brands_faqs"
  | "customers"
  | "deals"
  | "banners"
  | "content"
  | "messages"
  | "system"
  | "settings";

interface AdminKpis {
  revenueUsd: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  unreadMessages: number;
  openReturns?: number;
}

interface AdminReports {
  byPayment: Record<string, { count: number; totalUsd: number }>;
  byStatus: Record<string, number>;
  topProducts: { name: string; qty: number; revenueUsd: number }[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingDistrict: string;
  currency: string;
  exchangeRate: number;
  totalUsd: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNote: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    totalPriceUsd: number;
  }[];
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  isFeatured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

interface AdminCoupon {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderUsd: number;
  usedCount: number;
  usageLimit: number | null;
  autoApply?: boolean;
  isActive: boolean;
}

interface ContactMsg {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface SubRow {
  id: string;
  email: string;
  createdAt: string;
}

export function AdminDashboard({
  initialIsAdmin,
}: {
  initialIsAdmin: boolean;
}) {
  const { settings, refreshUser, logout, notify } = useStore();
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [tab, setTab] = useState<AdminTab>("overview");

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Admin data states
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [reports, setReports] = useState<AdminReports | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [subscribers, setSubscribers] = useState<SubRow[]>([]);
  const [storeForm, setStoreForm] = useState<StoreSettingDTO>(settings);

  // New/Edit product state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    sku: "",
    shortDescription: "",
    description: "",
    priceUsd: "95",
    salePriceUsd: "",
    stock: "20",
    categoryId: "",
    brandId: "",
    primaryImage: "/images/products/wooden-speaker.svg",
    galleryText: "",
    collectionTag: "Standard",
    tagsCsv: "",
    videoUrl: "",
    sizesText: "",
    colorsText: "",
    specsText: "",
    variantsText: "",
    addOnsText: "",
    crossSaleIds: [] as string[],
    isDigital: false,
    digitalFileUrl: "",
    isFeatured: true,
    isTrending: false,
    isHot: false,
    badgeText: "",
  });

  // New Category & Coupon state
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Package");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"PERCENT" | "FIXED_USD">(
    "PERCENT"
  );
  const [newCouponValue, setNewCouponValue] = useState("15");
  const [newCouponMin, setNewCouponMin] = useState("50");
  const [newCouponAuto, setNewCouponAuto] = useState(false);

  // Flash deal state
  const [dealProductId, setDealProductId] = useState("");
  const [dealTitle, setDealTitle] = useState("Deal of the Week");
  const [dealPriceUsd, setDealPriceUsd] = useState("89");
  const [dealTotalQty, setDealTotalQty] = useState("40");
  const [dealEndsAt, setDealEndsAt] = useState(
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 16)
  );

  const loadAllData = useCallback(async () => {
    try {
      const [ov, pr, or, ca, br, co, ms, st] = await Promise.all([
        fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/products").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/categories").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/brands").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/coupons").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/messages").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/settings").then((r) => (r.ok ? r.json() : null)),
      ]);

      if (ov?.kpis) setKpis(ov.kpis);
      if (ov?.reports) setReports(ov.reports);
      if (pr?.products) {
        setProducts(pr.products);
        setDealProductId((prev) => prev || pr.products[0]?.id || "");
      }
      if (or?.orders) setOrders(or.orders);
      if (ca?.categories) {
        setCategories(ca.categories);
        setProdForm((prev) => ({
          ...prev,
          categoryId: prev.categoryId || ca.categories[0]?.id || "",
        }));
      }
      if (br?.brands) setBrands(br.brands);
      if (co?.coupons) setCoupons(co.coupons);
      if (ms?.messages) setMessages(ms.messages);
      if (ms?.subscribers) setSubscribers(ms.subscribers);
      if (st?.settings) setStoreForm(st.settings);
    } catch {
      notify("Failed to load admin data.", "error");
    }
  }, [notify]);

  useEffect(() => {
    if (isAdmin) {
      loadAllData();
    }
  }, [isAdmin, loadAllData]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok && data.user?.role === "ADMIN") {
        await refreshUser();
        setIsAdmin(true);
        notify("Signed in to Owner Control Center");
      } else if (res.ok) {
        notify("This account does not have Owner Admin access.", "error");
      } else {
        notify(data.error || "Invalid credentials.", "error");
      }
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setProdForm((p) => ({ ...p, primaryImage: data.url }));
      notify("Image uploaded!");
    } else {
      notify(data.error || "Upload failed.", "error");
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const galleryImages = prodForm.galleryText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const sizes = prodForm.sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = prodForm.colorsText
      .split(",")
      .map((entry) => {
        const [cname, hex] = entry.split(":").map((s) => s.trim());
        return cname ? { name: cname, hex: hex || "#444444" } : null;
      })
      .filter((x): x is { name: string; hex: string } => Boolean(x));
    const specs = prodForm.specsText
      .split(";")
      .map((entry) => {
        const [label, ...rest] = entry.split(":");
        const value = rest.join(":").trim();
        return label?.trim() && value
          ? { label: label.trim(), value }
          : null;
      })
      .filter((x): x is { label: string; value: string } => Boolean(x));
    const addOnOptions = prodForm.addOnsText
      .split(";")
      .map((entry) => {
        const [label, extra] = entry.split(":");
        const extraUsd = Number(extra?.trim() || 0);
        return label?.trim() ? { label: label.trim(), extraUsd: Math.max(0, extraUsd) } : null;
      })
      .filter((x): x is { label: string; extraUsd: number } => Boolean(x));
    const variantMatrix = prodForm.variantsText
      .split(";")
      .map((entry) => {
        const [color, size, qty, imageUrl] = entry.split("|").map((s) => s.trim());
        return color && size
          ? {
              color,
              size,
              stock: Math.max(0, Number(qty || 0)),
              ...(imageUrl ? { imageUrl } : {}),
            }
          : null;
      })
      .filter(
        (x): x is { color: string; size: string; stock: number; imageUrl?: string } =>
          Boolean(x)
      );

    const payload = {
      name: prodForm.name,
      sku: prodForm.sku,
      shortDescription: prodForm.shortDescription,
      description: prodForm.description || prodForm.shortDescription,
      priceUsd: Number(prodForm.priceUsd),
      salePriceUsd: prodForm.salePriceUsd ? Number(prodForm.salePriceUsd) : null,
      stock: Number(prodForm.stock),
      categoryId: prodForm.categoryId,
      brandId: prodForm.brandId || null,
      primaryImage: prodForm.primaryImage,
      galleryImages:
        galleryImages.length > 0 ? galleryImages : [prodForm.primaryImage],
      collectionTag: prodForm.collectionTag || "Standard",
      tagsCsv: prodForm.tagsCsv,
      videoUrl: prodForm.videoUrl || null,
      sizes,
      colors,
      specs,
      variantMatrix,
      addOnOptions,
      crossSaleIds: prodForm.crossSaleIds,
      isDigital: prodForm.isDigital,
      digitalFileUrl: prodForm.digitalFileUrl || null,
      isFeatured: prodForm.isFeatured,
      isTrending: prodForm.isTrending,
      isHot: prodForm.isHot,
      badgeText: prodForm.badgeText || null,
    };

    const url = editingProductId
      ? `/api/admin/products/${editingProductId}`
      : "/api/admin/products";
    const method = editingProductId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      notify(editingProductId ? "Product updated!" : "Product created!");
      setShowProductForm(false);
      setEditingProductId(null);
      loadAllData();
    } else {
      notify(data.error || "Could not save product.", "error");
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted.", "info");
      loadAllData();
    }
  }

  async function handleOrderUpdate(
    id: string,
    updates: { orderStatus?: string; paymentStatus?: string; trackingNote?: string }
  ) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) {
      notify("Order updated!");
      loadAllData();
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        iconName: newCatIcon,
        isFeatured: true,
        sortOrder: categories.length + 1,
      }),
    });
    if (res.ok) {
      setNewCatName("");
      notify("Category created!");
      loadAllData();
    }
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Category deleted.", "info");
      loadAllData();
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCouponCode,
        type: newCouponType,
        value: Number(newCouponValue),
        minOrderUsd: Number(newCouponMin),
        autoApply: newCouponAuto,
      }),
    });
    if (res.ok) {
      setNewCouponCode("");
      setNewCouponAuto(false);
      notify("Coupon created!");
      loadAllData();
    }
  }

  async function handleSaveDeal(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/flash-sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: dealTitle,
        productId: dealProductId,
        dealPriceUsd: Number(dealPriceUsd),
        totalQuantity: Number(dealTotalQty),
        endsAt: new Date(dealEndsAt).toISOString(),
      }),
    });
    if (res.ok) {
      notify("Flash Deal updated on homepage!");
    } else {
      notify("Could not update Flash Deal.", "error");
    }
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f8f8] p-4">
        <div className="w-full max-w-md rounded-xl border border-[#e7e7e7] bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary-color)]/10 text-[var(--primary-color)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#040404]">
                Owner Admin Portal
              </h1>
              <p className="text-xs text-[#686666]">
                Sign in with your Owner Administrator account
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Owner Email"
              className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
            >
              {loggingIn ? "Verifying..." : "Enter Owner Dashboard"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-5 block text-center text-xs font-semibold text-[#686666] hover:text-[#040404]"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const navItems: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: ShoppingBag },
    { key: "inventory", label: "Inventory & Shipping", icon: Truck },
    { key: "orders", label: "Orders", icon: Package },
    { key: "returns", label: "Returns & Reviews", icon: MessageSquareReply },
    { key: "catalog", label: "Categories & Coupons", icon: FolderTree },
    { key: "brands_faqs", label: "Brands, FAQs & CSV", icon: Layers },
    { key: "customers", label: "Customers CRM", icon: Users },
    { key: "deals", label: "Flash Deals", icon: Flame },
    { key: "banners", label: "Sliders & Banners", icon: ImageIcon },
    { key: "content", label: "Blog & Testimonials", icon: FileText },
    { key: "messages", label: "Messages & Subscribers", icon: Mail },
    { key: "system", label: "Team, Showrooms & Backup", icon: Database },
    { key: "settings", label: "Theme & Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[#f6f6f6]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#e7e7e7] bg-white lg:flex">
        <div className="border-b border-[#ececec] px-6 py-5">
          <p className="text-xl font-bold text-[#040404]">
            {storeForm.brandName.toLowerCase()}
            <span className="text-[var(--primary-color)]">.</span>
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#999999]">
            Owner Control Center
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex w-full items-center gap-3 rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  tab === item.key
                    ? "bg-[var(--primary-color)] text-white"
                    : "text-[#040404] hover:bg-[#f8f8f8]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#ececec] p-4">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-md border border-[#e0e0e0] py-2 text-xs font-semibold text-[#040404] hover:border-[#040404]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              setIsAdmin(false);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        {/* Mobile Tab Switcher */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
          <h1 className="text-xl font-bold">Owner Admin</h1>
          <div className="flex flex-wrap gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`rounded px-3 py-1.5 text-xs font-semibold ${
                  tab === item.key
                    ? "bg-[var(--primary-color)] text-white"
                    : "bg-white text-[#040404]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#040404]">
                  Store Overview
                </h1>
                <p className="text-sm text-[#686666]">
                  Real-time ownership analytics across your catalog, orders, and
                  customers.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/api/admin/export?type=orders"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d9d9] bg-white px-3.5 py-2 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Orders CSV
                </a>
                <a
                  href="/api/admin/export?type=products"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d9d9] bg-white px-3.5 py-2 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Products CSV
                </a>
              </div>
            </div>

            {kpis && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-[#ececec] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#686666]">
                    Total Revenue
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[var(--primary-color)]">
                    {formatMoney(kpis.revenueUsd, "BDT", storeForm.usdToBdtRate)}
                  </p>
                  <p className="mt-1 text-xs text-[#999999]">
                    Bangladeshi Taka (BDT ৳)
                  </p>
                </div>
                <div className="rounded-xl border border-[#ececec] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#686666]">
                    Total Orders
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#040404]">
                    {kpis.totalOrders}
                  </p>
                  <p className="mt-1 text-xs text-[#686666]">
                    {kpis.pendingOrders} awaiting · {kpis.openReturns || 0} open returns
                  </p>
                </div>
                <div className="rounded-xl border border-[#ececec] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#686666]">
                    Catalog Inventory
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#040404]">
                    {kpis.totalProducts}
                  </p>
                  <p className="mt-1 text-xs text-amber-600">
                    {kpis.lowStockProducts} low-stock alerts (≤15)
                  </p>
                </div>
                <div className="rounded-xl border border-[#ececec] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#686666]">
                    Customers &amp; Inbox
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#040404]">
                    {kpis.totalCustomers}
                  </p>
                  <p className="mt-1 text-xs text-[#686666]">
                    {kpis.unreadMessages} unread contact messages
                  </p>
                </div>
              </div>
            )}

            {reports && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[#ececec] bg-white p-6">
                  <h2 className="mb-4 text-base font-bold text-[#040404]">
                    Revenue by Payment Method
                  </h2>
                  <div className="space-y-3 text-sm">
                    {Object.entries(reports.byPayment).map(([method, stat]) => (
                      <div
                        key={method}
                        className="flex items-center justify-between rounded-lg bg-[#f8f8f8] px-4 py-2.5"
                      >
                        <div>
                          <span className="font-bold text-[#040404]">
                            {method}
                          </span>
                          <span className="ml-2 text-xs text-[#686666]">
                            ({stat.count} orders)
                          </span>
                        </div>
                        <span className="font-bold text-[var(--primary-color)]">
                          {formatMoney(
                            stat.totalUsd,
                            "BDT",
                            storeForm.usdToBdtRate
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#ececec] bg-white p-6">
                  <h2 className="mb-4 text-base font-bold text-[#040404]">
                    Top Selling Products
                  </h2>
                  <div className="space-y-2.5 text-sm">
                    {reports.topProducts.length === 0 ? (
                      <p className="text-xs text-[#686666]">
                        No sales recorded yet.
                      </p>
                    ) : (
                      reports.topProducts.map((tp) => (
                        <div
                          key={tp.name}
                          className="flex items-center justify-between border-b border-[#f2f2f2] pb-2 last:border-0"
                        >
                          <span className="truncate font-medium text-[#040404]">
                            {tp.name}{" "}
                            <span className="text-xs text-[#686666]">
                              ({tp.qty} sold)
                            </span>
                          </span>
                          <span className="font-bold text-[#040404]">
                            {formatMoney(
                              tp.revenueUsd,
                              "BDT",
                              storeForm.usdToBdtRate
                            )}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#ececec] bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="text-xs font-semibold text-[var(--primary-color)] hover:underline"
                >
                  Manage All Orders →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#ececec] text-xs uppercase text-[#686666]">
                    <tr>
                      <th className="py-3">Order #</th>
                      <th className="py-3">Customer</th>
                      <th className="py-3">Payment</th>
                      <th className="py-3">Status</th>
                      <th className="py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-semibold">{o.orderNumber}</td>
                        <td className="py-3">{o.customerName}</td>
                        <td className="py-3 text-xs">
                          {o.paymentMethod} ({o.paymentStatus})
                        </td>
                        <td className="py-3">
                          <span className="rounded-full bg-[#f3eee7] px-2.5 py-0.5 text-xs font-semibold">
                            {o.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold">
                          {formatMoney(o.totalUsd, "BDT", storeForm.usdToBdtRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Products</h1>
                <p className="text-sm text-[#686666]">
                  Add, update, upload images, and manage stock across your catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setProdForm({
                    name: "",
                    sku: `HBT-${Date.now().toString().slice(-4)}`,
                    shortDescription: "",
                    description: "",
                    priceUsd: "650",
                    salePriceUsd: "",
                    stock: "20",
                    categoryId: categories[0]?.id || "",
                    primaryImage: "/images/habbito/products/habitto-acid-wash-1.png",
                    isFeatured: true,
                    isTrending: false,
                    isHot: false,
                    badgeText: "",
                    brandId: brands[0]?.id || "",
                    galleryText: "",
                    collectionTag: "Standard",
                    tagsCsv: "",
                    videoUrl: "",
                    sizesText: "",
                    colorsText: "",
                    specsText: "",
                    variantsText: "",
                    addOnsText: "",
                    crossSaleIds: [],
                    isDigital: false,
                    digitalFileUrl: "",
                  });
                  setShowProductForm(true);
                }}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-xl border border-[#ececec] bg-white p-6 shadow-sm"
              >
                <h3 className="mb-4 text-base font-bold">
                  {editingProductId ? "Edit Product" : "New Product"}
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, name: e.target.value })
                    }
                    placeholder="Product Name *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={prodForm.sku}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, sku: e.target.value })
                    }
                    placeholder="SKU *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm uppercase"
                  />
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, categoryId: e.target.value })
                    }
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="1"
                    required
                    value={prodForm.priceUsd}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, priceUsd: e.target.value })
                    }
                    placeholder="Regular Price (৳ BDT) *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="number"
                    step="1"
                    value={prodForm.salePriceUsd}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, salePriceUsd: e.target.value })
                    }
                    placeholder="Sale Price (৳ BDT, optional)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="number"
                    required
                    value={prodForm.stock}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, stock: e.target.value })
                    }
                    placeholder="Stock Quantity *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={prodForm.shortDescription}
                    onChange={(e) =>
                      setProdForm({
                        ...prodForm,
                        shortDescription: e.target.value,
                      })
                    }
                    placeholder="Short Summary *"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm sm:col-span-2"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={prodForm.primaryImage}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, primaryImage: e.target.value })
                      }
                      placeholder="Image Path"
                      className="h-11 flex-1 rounded-md border border-[#e0e0e0] px-3 text-xs"
                    />
                    <label className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md border border-[#e0e0e0] bg-[#f8f8f8] px-3 text-xs font-semibold hover:border-[#040404]">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    value={prodForm.description}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, description: e.target.value })
                    }
                    placeholder="Full Product Description"
                    className="rounded-md border border-[#e0e0e0] p-3 text-sm sm:col-span-3"
                  />
                  <select
                    value={prodForm.brandId}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, brandId: e.target.value })
                    }
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  >
                    <option value="">No Brand / Own Label</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={prodForm.collectionTag}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, collectionTag: e.target.value })
                    }
                    placeholder="Collection Tag (e.g. Best Seller)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.tagsCsv}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, tagsCsv: e.target.value })
                    }
                    placeholder="Tags CSV (e.g. craft, gift, wooden)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.sizesText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, sizesText: e.target.value })
                    }
                    placeholder="Sizes CSV (e.g. Standard, Large)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.colorsText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, colorsText: e.target.value })
                    }
                    placeholder="Colors (Walnut:#6b4423, Oak:#c89d66)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.videoUrl}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, videoUrl: e.target.value })
                    }
                    placeholder="Product Video URL (MP4/YouTube, optional)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.specsText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, specsText: e.target.value })
                    }
                    placeholder="Specs (Fabric:Combed Cotton; Fit:Oversized)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={prodForm.addOnsText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, addOnsText: e.target.value })
                    }
                    placeholder="Add-Ons (Gift Box:100; Custom Card:50)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={prodForm.variantsText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, variantsText: e.target.value })
                    }
                    placeholder="Variant Stock Matrix (Color|Size|Stock; e.g. Stone Charcoal|L|15)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-xs sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={prodForm.galleryText}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, galleryText: e.target.value })
                    }
                    placeholder="Gallery Image URLs (comma-separated)"
                    className="h-11 rounded-md border border-[#e0e0e0] px-3 text-xs sm:col-span-2"
                  />
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={prodForm.isDigital}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, isDigital: e.target.checked })
                        }
                      />
                      Digital Item
                    </label>
                    {prodForm.isDigital && (
                      <input
                        type="text"
                        value={prodForm.digitalFileUrl}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            digitalFileUrl: e.target.value,
                          })
                        }
                        placeholder="Download URL / PDF path"
                        className="h-9 flex-1 rounded border border-[#e0e0e0] px-2.5 text-xs"
                      />
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <p className="mb-1.5 text-xs font-semibold text-[#686666]">
                      Cross-Sale Products (Frequently Bought Together):
                    </p>
                    <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto rounded border border-[#ececec] bg-[#fafafa] p-2">
                      {products
                        .filter((other) => other.id !== editingProductId)
                        .map((other) => {
                          const checked = prodForm.crossSaleIds.includes(other.id);
                          return (
                            <label
                              key={other.id}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#e0e0e0] bg-white px-2.5 py-1 text-[11px]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...prodForm.crossSaleIds, other.id]
                                    : prodForm.crossSaleIds.filter(
                                        (x) => x !== other.id
                                      );
                                  setProdForm({
                                    ...prodForm,
                                    crossSaleIds: next,
                                  });
                                }}
                              />
                              <span className="max-w-[160px] truncate">
                                {other.name}
                              </span>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-5 text-xs font-semibold sm:col-span-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={prodForm.isFeatured}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            isFeatured: e.target.checked,
                          })
                        }
                      />
                      Featured
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={prodForm.isTrending}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            isTrending: e.target.checked,
                          })
                        }
                      />
                      Trending
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={prodForm.isHot}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, isHot: e.target.checked })
                        }
                      />
                      Hot Badge
                    </label>
                  </div>
                </div>
                <div className="mt-5 flex gap-3">
                  <button
                    type="submit"
                    className="rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase text-white"
                  >
                    Save Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="rounded-md border border-[#e0e0e0] px-5 py-2.5 text-xs font-semibold uppercase"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#ececec] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#ececec] bg-[#f8f8f8] text-xs uppercase text-[#686666]">
                  <tr>
                    <th className="px-4 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2f2f2]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.primaryImage}
                            alt={p.name}
                            className="h-11 w-11 rounded bg-[#f6f6f6] object-contain p-1"
                          />
                          <div>
                            <p className="font-semibold text-[#040404]">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#999999]">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#686666]">
                        {p.categoryName}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatMoney(p.salePriceUsd ?? p.priceUsd, "BDT", storeForm.usdToBdtRate)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-semibold ${
                            p.stock <= 15
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProductId(p.id);
                            setProdForm({
                              name: p.name,
                              sku: p.sku,
                              shortDescription: p.shortDescription,
                              description: p.description,
                              priceUsd: String(p.priceUsd),
                              salePriceUsd: p.salePriceUsd
                                ? String(p.salePriceUsd)
                                : "",
                              stock: String(p.stock),
                              categoryId: p.categoryId,
                              primaryImage: p.primaryImage,
                              isFeatured: p.isFeatured,
                              isTrending: p.isTrending,
                              isHot: p.isHot,
                              badgeText: p.badgeText ?? "",
                              brandId: p.brandId ?? "",
                              galleryText: (p.galleryImages || []).join(", "),
                              collectionTag: p.collectionTag || "Standard",
                              tagsCsv: (p.tags || []).join(", "),
                              videoUrl: p.videoUrl ?? "",
                              sizesText: (p.sizes || []).join(", "),
                              colorsText: (p.colors || [])
                                .map((c) => `${c.name}:${c.hex}`)
                                .join(", "),
                              specsText: (p.specs || [])
                                .map((s) => `${s.label}:${s.value}`)
                                .join("; "),
                              variantsText: (p.variantMatrix || [])
                                .map(
                                  (v) =>
                                    `${v.color}|${v.size}|${v.stock}${
                                      v.imageUrl ? `|${v.imageUrl}` : ""
                                    }`
                                )
                                .join("; "),
                              addOnsText: (p.addOnOptions || [])
                                .map((a) => `${a.label}:${a.extraUsd}`)
                                .join("; "),
                              crossSaleIds: p.crossSaleIds || [],
                              isDigital: p.isDigital,
                              digitalFileUrl: p.digitalFileUrl ?? "",
                            });
                            setShowProductForm(true);
                          }}
                          className="mr-3 text-xs font-semibold text-[#040404] hover:text-[var(--primary-color)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Orders Fulfillment</h1>
                <p className="text-sm text-[#686666]">
                  Update shipping statuses, payment state, and courier notes.
                </p>
              </div>
              <a
                href="/api/admin/export?type=orders"
                className="inline-flex items-center gap-2 rounded-md border border-[#d9d9d9] bg-white px-4 py-2 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)]"
              >
                <Download className="h-3.5 w-3.5" />
                Export Orders CSV
              </a>
            </div>
            <div className="space-y-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-[#ececec] bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f2f2f2] pb-4">
                    <div>
                      <p className="text-base font-bold text-[#040404]">
                        {o.orderNumber} · {o.customerName}
                      </p>
                      <p className="text-xs text-[#686666]">
                        {o.customerPhone} · {o.customerEmail}
                      </p>
                      <p className="mt-1 text-xs text-[#686666]">
                        {o.shippingAddress},{" "}
                        {o.shippingCity.toLowerCase() ===
                        o.shippingDistrict.toLowerCase()
                          ? o.shippingDistrict
                          : `${o.shippingCity}, ${o.shippingDistrict}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={o.orderStatus}
                        onChange={(e) =>
                          handleOrderUpdate(o.id, { orderStatus: e.target.value })
                        }
                        className="h-9 rounded border border-[#e0e0e0] px-2.5 text-xs font-semibold"
                      >
                        {[
                          "PENDING",
                          "CONFIRMED",
                          "PROCESSING",
                          "SHIPPED",
                          "DELIVERED",
                          "CANCELLED",
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <select
                        value={o.paymentStatus}
                        onChange={(e) =>
                          handleOrderUpdate(o.id, {
                            paymentStatus: e.target.value,
                          })
                        }
                        className="h-9 rounded border border-[#e0e0e0] px-2.5 text-xs font-semibold"
                      >
                        {["PENDING", "PAID", "FAILED"].map((s) => (
                          <option key={s} value={s}>
                            Pay: {s}
                          </option>
                        ))}
                      </select>
                      <span className="text-base font-bold text-[var(--primary-color)]">
                        {formatMoney(o.totalUsd, "BDT", storeForm.usdToBdtRate)}
                      </span>
                      <Link
                        href={`/invoice/${o.orderNumber}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded border border-[#e0e0e0] px-2.5 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Invoice
                      </Link>
                      <Link
                        href={`/shipping-label/${o.orderNumber}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded border border-[#e0e0e0] px-2.5 text-xs font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Label
                      </Link>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#686666]">
                    <div>
                      {o.items.map((it) => `${it.productName} ×${it.quantity}`).join(", ")}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        handleOrderUpdate(o.id, {
                          trackingNote: String(formData.get("note") || ""),
                        });
                      }}
                      className="flex gap-2"
                    >
                      <input
                        name="note"
                        defaultValue={o.trackingNote || ""}
                        placeholder="Courier tracking note..."
                        className="h-8 w-56 rounded border border-[#e0e0e0] px-2.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="h-8 rounded bg-[#040404] px-3 text-xs font-semibold text-white"
                      >
                        Save Note
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES & COUPONS */}
        {tab === "catalog" && (
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
            {/* Categories */}
            <div className="rounded-xl border border-[#ececec] bg-white p-6">
              <h2 className="mb-4 text-lg font-bold">Categories</h2>
              <form onSubmit={handleCreateCategory} className="mb-5 flex gap-2">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="h-10 flex-1 rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
                <select
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  className="h-10 rounded-md border border-[#e0e0e0] px-2.5 text-xs"
                >
                  {[
                    "Package",
                    "Gift",
                    "Trees",
                    "Shirt",
                    "ShoppingBag",
                    "Lamp",
                    "Headphones",
                    "Watch",
                    "Flame",
                  ].map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="h-10 rounded-md bg-[var(--primary-color)] px-4 text-xs font-semibold uppercase text-white"
                >
                  Add
                </button>
              </form>
              <div className="divide-y divide-[#f2f2f2]">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span>
                      <strong>{c.name}</strong>{" "}
                      <span className="text-xs text-[#999999]">
                        ({c._count?.products ?? 0} products)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons */}
            <div className="rounded-xl border border-[#ececec] bg-white p-6">
              <h2 className="mb-4 text-lg font-bold">Discount Coupons</h2>
              <form
                onSubmit={handleCreateCoupon}
                className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="CODE25"
                  className="h-10 rounded-md border border-[#e0e0e0] px-3 text-xs uppercase"
                />
                <select
                  value={newCouponType}
                  onChange={(e) =>
                    setNewCouponType(
                      e.target.value as "PERCENT" | "FIXED_USD"
                    )
                  }
                  className="h-10 rounded-md border border-[#e0e0e0] px-2 text-xs"
                >
                  <option value="PERCENT">% Off</option>
                  <option value="FIXED_USD">৳ Fixed</option>
                </select>
                <input
                  type="number"
                  required
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(e.target.value)}
                  placeholder="Value"
                  className="h-10 rounded-md border border-[#e0e0e0] px-3 text-xs"
                />
                <button
                  type="submit"
                  className="h-10 rounded-md bg-[#040404] px-3 text-xs font-semibold uppercase text-white"
                >
                  Create
                </button>
                <label className="col-span-2 flex items-center gap-2 pt-1 text-xs font-semibold text-[#040404] sm:col-span-4">
                  <input
                    type="checkbox"
                    checked={newCouponAuto}
                    onChange={(e) => setNewCouponAuto(e.target.checked)}
                  />
                  Auto-Apply Promotion at Checkout (no code needed when order meets min subtotal)
                </label>
              </form>
              <div className="divide-y divide-[#f2f2f2]">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <Tag className="h-3.5 w-3.5 text-[var(--primary-color)]" />
                        {cp.code}
                        {cp.autoApply && (
                          <span className="rounded bg-[var(--primary-color)]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--primary-color)]">
                            AUTO
                          </span>
                        )}
                      </span>
                      <p className="text-xs text-[#686666]">
                        {cp.type === "PERCENT"
                          ? `${cp.value}% off`
                          : `৳${cp.value} off`}{" "}
                        · Min ৳{cp.minOrderUsd} · Used {cp.usedCount}x
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/admin/coupons", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: cp.id,
                              autoApply: !cp.autoApply,
                            }),
                          });
                          loadAllData();
                        }}
                        className={`rounded border px-2 py-1 text-[11px] font-semibold ${
                          cp.autoApply
                            ? "border-[var(--primary-color)] text-[var(--primary-color)]"
                            : "border-[#e0e0e0] text-[#686666]"
                        }`}
                      >
                        {cp.autoApply ? "Auto: ON" : "Auto: OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/admin/coupons", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: cp.id,
                              isActive: !cp.isActive,
                            }),
                          });
                          loadAllData();
                        }}
                        className={`rounded px-2.5 py-1 text-xs font-semibold ${
                          cp.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {cp.isActive ? "Active" : "Paused"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FLASH DEALS */}
        {tab === "deals" && (
          <form
            onSubmit={handleSaveDeal}
            className="max-w-xl rounded-xl border border-[#ececec] bg-white p-6"
          >
            <h1 className="text-xl font-bold">Configure Deal of the Week</h1>
            <p className="mt-1 text-sm text-[#686666]">
              Controls the countdown Deal banner on your homepage.
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Featured Deal Product
                </label>
                <select
                  value={dealProductId}
                  onChange={(e) => setDealProductId(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatMoney(p.priceUsd, "BDT", storeForm.usdToBdtRate)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Deal Price (৳ BDT)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={dealPriceUsd}
                    onChange={(e) => setDealPriceUsd(e.target.value)}
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Batch Quantity
                  </label>
                  <input
                    type="number"
                    required
                    value={dealTotalQty}
                    onChange={(e) => setDealTotalQty(e.target.value)}
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Offer Ends At
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dealEndsAt}
                  onChange={(e) => setDealEndsAt(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Publish Flash Deal
              </button>
            </div>
          </form>
        )}

        {/* MESSAGES & SUBSCRIBERS */}
        {tab === "messages" && (
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            <div className="rounded-xl border border-[#ececec] bg-white p-6 xl:col-span-8">
              <h2 className="mb-4 text-lg font-bold">Contact Inquiries</h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[#686666]">No inquiries yet.</p>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-[#ececec] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#040404]">
                            {m.subject}
                          </p>
                          <p className="text-xs text-[#686666]">
                            {m.name} ({m.email}) {m.phone && `· ${m.phone}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/messages", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: m.id,
                                isRead: !m.isRead,
                              }),
                            });
                            loadAllData();
                          }}
                          className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                            m.isRead
                              ? "bg-neutral-100 text-neutral-600"
                              : "bg-[var(--primary-color)]/10 text-[var(--primary-color)]"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          {m.isRead ? "Read" : "Mark Read"}
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-[#3a3a3a]">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#ececec] bg-white p-6 xl:col-span-4">
              <h2 className="mb-4 text-lg font-bold">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              <div className="divide-y divide-[#f2f2f2] text-sm">
                {subscribers.map((s) => (
                  <div key={s.id} className="py-2.5">
                    {s.email}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SLIDERS & BANNERS */}
        {tab === "banners" && <AdminBannersTab />}

        {/* BLOG & TESTIMONIALS */}
        {tab === "content" && <AdminContentTab />}

        {/* INVENTORY & SHIPPING ZONES */}
        {tab === "inventory" && (
          <AdminInventoryShippingTab
            products={products}
            onReloadProducts={loadAllData}
          />
        )}

        {/* BRANDS, FAQS, GALLERY & CSV IMPORT */}
        {tab === "brands_faqs" && (
          <AdminBrandsFaqsGalleryTab onProductsImported={loadAllData} />
        )}

        {/* CUSTOMERS CRM */}
        {tab === "customers" && (
          <AdminCustomersTab usdToBdtRate={storeForm.usdToBdtRate} />
        )}

        {/* RETURNS & REVIEWS MODERATION */}
        {tab === "returns" && <AdminReturnsReviewsTab />}

        {/* TEAM, LOCATIONS, AUDIT LOG & BACKUP */}
        {tab === "system" && <AdminSystemTab />}

        {/* THEME OPTIONS & STORE SETTINGS */}
        {tab === "settings" && (
          <AdminThemeSettingsTab
            storeForm={storeForm}
            setStoreForm={setStoreForm}
            onSaved={loadAllData}
          />
        )}
      </div>
    </div>
  );
}
