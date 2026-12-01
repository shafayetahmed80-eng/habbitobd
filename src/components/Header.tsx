"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

export function Header({
  categories,
  isHome = false,
}: {
  categories?: CategoryDTO[];
  isHome?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    settings,
    categories: contextCategories,
    lang,
    setLang,
    t,
    formatPrice,
    cartCount,
    wishlistIds,
    compareIds,
    setCartDrawerOpen,
    setMobileMenuOpen,
    user,
  } = useStore();

  const resolvedCategories =
    categories && categories.length > 0 ? categories : contextCategories;

  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductDTO[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [annIdx, setAnnIdx] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const catDropdownRef = useRef<HTMLDivElement>(null);

  const announcementItems = [
    settings.announcementText,
    ...(settings.themeOptions.announcementsList || []),
  ].filter(Boolean);

  useEffect(() => {
    if (announcementItems.length <= 1) return;
    const id = setInterval(() => {
      setAnnIdx((prev) => (prev + 1) % announcementItems.length);
    }, 4500);
    return () => clearInterval(id);
  }, [announcementItems.length]);

  useEffect(() => {
    setCatMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(e.target as Node)
      ) {
        setCatMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=5`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.items ?? []);
          setSearchOpen(true);
        }
      } catch {
        // ignore search error
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchOpen(false);
    const q = searchQuery.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  const navLinks = [
    { href: "/", label: t("navHome") },
    { href: "/shop", label: t("navShop") },
    { href: "/shop?filter=on-sale", label: t("navDeals") },
    { href: "/blog", label: t("navBlog") },
    { href: "/track-order", label: t("navTrack") },
    { href: "/about", label: t("navAbout") },
    { href: "/contact", label: t("navContact") },
  ];

  const brandWord = settings.brandName.toLowerCase();
  const to = settings.themeOptions;
  const headerCats = resolvedCategories.slice(0, to.headerCategoriesLimit || 10);

  return (
    <header
      className={`z-40 transition-shadow ${
        to.stickyHeader
          ? "sticky top-0 shadow-[0_2px_12px_rgba(0,0,0,0.05)]"
          : "relative"
      }`}
      style={{
        backgroundColor: "var(--header-bg)",
        color: "var(--header-text)",
      }}
    >
      {/* Top Announcement Bar */}
      <div className="border-b border-[#2b2f24] bg-[#181a15] text-xs text-[#e6dfd3]">
        <div className="velora-container flex flex-wrap items-center justify-between gap-2 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[#e6dfd3]">
            <span className="hidden rounded-full border border-[#c99a63]/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c99a63] sm:inline-block">
              {settings.brandTagline || "STYLE • COMFORT • ELEGANCE"}
            </span>
            <span>
              {announcementItems[annIdx % announcementItems.length] ||
                settings.announcementText}
            </span>
            <Link
              href={settings.announcementLinkUrl}
              className="inline-flex items-center gap-1 font-semibold text-[#c99a63] underline underline-offset-4 hover:opacity-85"
            >
              <span>{settings.announcementLinkText}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {/* Language Toggle */}
            <div className="inline-flex items-center rounded border border-[#2b2f24] bg-[#22251d] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded px-2 py-0.5 transition ${
                  lang === "en"
                    ? "bg-[var(--primary-color)] text-[#e6dfd3]"
                    : "text-[#a8a499] hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded px-2 py-0.5 transition ${
                  lang === "bn"
                    ? "bg-[var(--primary-color)] text-[#e6dfd3]"
                    : "text-[#a8a499] hover:text-white"
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Store Currency Badge (BDT Only) */}
            <span className="rounded border border-[#2b2f24] bg-[#22251d] px-2.5 py-0.5 text-[11px] font-semibold text-[#c99a63]">
              BDT ৳
            </span>

            <div className="flex items-center gap-3 text-[11px] font-medium text-[#a8a499]">
              <Link href="/store-locator" className="hover:text-[#c99a63]">
                Outlet 01
              </Link>
              <span>·</span>
              <Link href="/faqs" className="hover:text-[#c99a63]">
                {t("navFaqs")}
              </Link>
              <span>·</span>
              <Link
                href="/track-order"
                className="hover:text-[#c99a63]"
              >
                {t("navTrack")}
              </Link>
              {user?.role === "ADMIN" && (
                <>
                  <span>·</span>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 font-semibold text-[#c99a63]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t("ownerPanel")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Header Middle: Brand + Live Search + Meta Icons */}
      <div className="border-b border-[#f0f0f0] py-4 xl:border-b-0 xl:py-5">
        <div className="velora-container flex items-center justify-between gap-4">
          {/* Mobile menu button + Brand Logo */}
          <div
            className={`flex min-w-0 items-center gap-2 sm:gap-3 ${
              settings.headerStyle === "centered-logo" ? "md:order-2" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#e7e7e7] text-[#040404] sm:h-10 sm:w-10 xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/"
              className="flex min-w-0 items-center gap-2 sm:gap-2.5"
              style={{ color: "var(--header-text)" }}
            >
              {to.logoUrl?.trim() ? (
                <>
                  <img
                    src={to.logoUrl.trim()}
                    alt={settings.brandName}
                    style={{ height: `${to.logoHeightPx || 40}px`, width: `${to.logoHeightPx || 40}px` }}
                    className="h-8 w-8 shrink-0 rounded-full border border-[#c99a63]/65 object-cover shadow-xs sm:h-10 sm:w-10"
                  />
                  <div className="min-w-0 leading-tight">
                    <span className="block text-base font-extrabold uppercase tracking-[0.06em] sm:text-[22px] sm:tracking-[0.14em]">
                      {settings.brandName}
                    </span>
                    <span className="hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-[#576335] sm:block">
                      {settings.brandTagline || "STYLE • COMFORT • ELEGANCE"}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-2xl font-extrabold uppercase tracking-[0.12em]">{brandWord}</span>
                  <span className="text-[var(--primary-color)]">.</span>
                </>
              )}
            </Link>
          </div>

          {/* Search Bar */}
          <div
            ref={searchRef}
            className={`relative hidden flex-1 max-w-2xl md:block ${
              settings.headerStyle === "centered-logo" ? "md:order-1 md:max-w-sm" : ""
            }`}
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setSearchOpen(true);
                }}
                placeholder={t("searchPlaceholder")}
                className="h-12 w-full rounded-md bg-[#f3f4f7] pl-11 pr-10 text-sm text-[#040404] placeholder:text-[#999999] focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setSearchOpen(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#040404]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            {searchOpen && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-lg border border-[#e7e7e7] bg-white shadow-xl">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-[#686666]">
                    No products matched &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f2f2f2]">
                    {searchResults.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#f8f8f8]"
                      >
                        <img
                          src={p.primaryImage}
                          alt={p.name}
                          className="h-11 w-11 rounded bg-[#f6f6f6] object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#040404]">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#686666]">
                            {p.categoryName}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[var(--primary-color)]">
                          {formatPrice(p.salePriceUsd ?? p.priceUsd)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full bg-[#f8f8f8] px-4 py-2.5 text-center text-xs font-semibold text-[var(--primary-color)] hover:underline"
                    >
                      View all results in Shop →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Meta Actions */}
          <div className="flex items-center gap-3 sm:gap-5 md:order-3">
            {/* Mobile language toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              className="rounded border border-[#e7e7e7] px-2 py-1 text-xs font-semibold text-[#040404] md:hidden"
            >
              {lang === "en" ? "বাংলা" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-1 text-[#040404] transition hover:text-[var(--primary-color)]"
              title="Cart"
            >
              <ShoppingCart className="h-5 w-5 stroke-[1.7]" />
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary-color)] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            </button>

            {to.enableCompare && (
              <Link
                href="/compare"
                className="relative hidden p-1 text-[#040404] transition hover:text-[var(--primary-color)] sm:block"
                title="Compare"
              >
                <ArrowLeftRight className="h-5 w-5 stroke-[1.7]" />
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary-color)] px-1 text-[10px] font-bold text-white">
                  {compareIds.length}
                </span>
              </Link>
            )}

            {to.enableWishlist && (
              <Link
                href="/wishlist"
                className="relative hidden p-1 text-[#040404] transition hover:text-[var(--primary-color)] sm:block"
                title="Wishlist"
              >
                <Heart className="h-5 w-5 stroke-[1.7]" />
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary-color)] px-1 text-[10px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              </Link>
            )}

            <Link
              href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"}
              className="flex items-center gap-1.5 p-1 text-[#040404] transition hover:text-[var(--primary-color)]"
              title={user ? user.name : "Login / Account"}
            >
              <User className="h-5 w-5 stroke-[1.7]" />
              <span className="hidden text-xs font-semibold lg:inline">
                {user ? user.name.split(" ")[0] : t("account")}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Navigation Row */}
      <div className="hidden border-b border-[#f0f0f0] xl:block">
        <div className="velora-container flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Categories Menu Button (works everywhere including Studio Hanger Hero homepage) */}
            <div ref={catDropdownRef} className="relative w-[225px]">
              <button
                type="button"
                onClick={() => setCatMenuOpen((v) => !v)}
                className="flex h-12 w-full items-center justify-between rounded-t-md bg-[var(--primary-color)] px-5 text-sm font-semibold text-white transition hover:opacity-95 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Menu className="h-4 w-4" />
                  <span>{t("categoriesBtn")}</span>
                </span>
                {(!isHome || (to.heroMode || "hanger-rack") === "hanger-rack") && (
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      catMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                )}
              </button>

              {/* Floating dropdown for non-home pages or hanger-rack homepage mode */}
              {(!isHome || (to.heroMode || "hanger-rack") === "hanger-rack") &&
                catMenuOpen && (
                  <div className="absolute left-0 right-0 top-full z-50 rounded-b-md border border-t-0 border-[#e7e7e7] bg-white py-2 shadow-xl">
                    <CategoryMenuList
                      categories={headerCats}
                      onSelect={() => setCatMenuOpen(false)}
                    />
                  </div>
                )}
            </div>

            {/* Main Nav Links */}
            <nav className="flex items-center gap-7">
              {navLinks.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.split("?")[0]);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`py-3 text-[15px] font-medium transition hover:text-[var(--header-hover)] ${
                      active ? "text-[var(--header-hover)]" : ""
                    }`}
                    style={active ? undefined : { color: "var(--header-text)" }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Hotline */}
          <div className="flex items-center gap-2 text-sm font-semibold text-[#040404]">
            <Phone className="h-4 w-4 text-[var(--primary-color)]" />
            <a
              href={`tel:${settings.hotline}`}
              className="hover:text-[var(--primary-color)]"
            >
              {settings.hotline}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function CategoryMenuList({
  categories,
  onSelect,
}: {
  categories: CategoryDTO[];
  onSelect?: () => void;
}) {
  return (
    <ul className="divide-y divide-[#f5f5f5]">
      {categories.map((cat) => (
        <li key={cat.id} className="group/cat relative">
          <Link
            href={`/shop?category=${cat.slug}`}
            onClick={onSelect}
            className="flex items-center justify-between px-5 py-2.5 text-[13.5px] font-medium text-[#040404] transition hover:bg-[#fafafa] hover:text-[var(--primary-color)]"
          >
            <span>{cat.name}</span>
            {cat.children && cat.children.length > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-[#999999]" />
            )}
          </Link>

          {cat.children && cat.children.length > 0 && (
            <div className="invisible absolute left-full top-0 z-[70] w-64 rounded-md border border-[#e7e7e7] bg-white p-3 opacity-0 shadow-2xl transition-all duration-150 group-hover/cat:visible group-hover/cat:opacity-100">
              <div className="mb-2 flex items-center gap-2.5 border-b border-[#f0f0f0] pb-2">
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="h-9 w-9 rounded bg-[#f7f5f0] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#181a15]">
                    {cat.name}
                  </p>
                  <p className="text-[10px] text-[#686666]">
                    {cat.productCount} styles available
                  </p>
                </div>
              </div>
              <div className="space-y-0.5">
                {cat.children.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/shop?category=${sub.slug}`}
                    onClick={onSelect}
                    className="flex items-center justify-between rounded px-2.5 py-1.5 text-[13px] text-[#040404] hover:bg-[#f8f8f8] hover:text-[var(--primary-color)]"
                  >
                    <span>{sub.name}</span>
                    {sub.productCount > 0 && (
                      <span className="text-[11px] text-[#999999]">{sub.productCount}</span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
