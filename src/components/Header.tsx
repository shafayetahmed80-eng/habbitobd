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
    }, 5500);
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

  const brandWord = settings.brandName;
  const to = settings.themeOptions;
  const headerCats = resolvedCategories.slice(0, to.headerCategoriesLimit || 10);

  return (
    <header
      className={`z-40 border-b border-[#1f1b16]/8 ${
        to.stickyHeader ? "sticky top-0" : "relative"
      }`}
      style={{
        backgroundColor: "var(--header-bg)",
        color: "var(--header-text)",
      }}
    >
      {/* Top Announcement Bar */}
      <div className="border-b border-[#efe9de]/10 bg-[#161513] text-xs text-[#efe9de]">
        <div className="velora-container flex flex-wrap items-center justify-between gap-2 py-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[#aaa398]">
            <span className="text-[#efe9de]">
              {announcementItems[annIdx % announcementItems.length] ||
                settings.announcementText}
            </span>
            <Link
              href={settings.announcementLinkUrl}
              className="inline-flex items-center gap-1 font-medium text-[#c99a63] underline-offset-4 hover:underline"
            >
              <span>{settings.announcementLinkText}</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
            </Link>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            {/* Language Toggle */}
            <div className="inline-flex items-center rounded-[6px] border border-[#efe9de]/12 bg-[#1c1a18] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-[4px] px-2 py-0.5 transition-colors duration-150 cursor-pointer ${
                  lang === "en"
                    ? "bg-[var(--primary-color)] text-[#efe9de]"
                    : "text-[#aaa398] hover:text-[#efe9de]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded-[4px] px-2 py-0.5 transition-colors duration-150 cursor-pointer ${
                  lang === "bn"
                    ? "bg-[var(--primary-color)] text-[#efe9de]"
                    : "text-[#aaa398] hover:text-[#efe9de]"
                }`}
              >
                বাংলা
              </button>
            </div>

            <span className="font-mono text-[11px] text-[#8a847a] tabular-nums">
              BDT ৳
            </span>

            <div className="flex items-center gap-3 text-xs text-[#aaa398]">
              <Link href="/store-locator" className="hover:text-[#efe9de]">
                Outlet 01
              </Link>
              <Link href="/faqs" className="hover:text-[#efe9de]">
                {t("navFaqs")}
              </Link>
              <Link href="/track-order" className="hover:text-[#efe9de]">
                {t("navTrack")}
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 font-medium text-[#c99a63]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 stroke-[1.5]" />
                  {t("ownerPanel")}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Header Middle: Brand + Search + Utility Actions */}
      <div className="py-3 xl:py-3.5">
        <div className="velora-container flex items-center justify-between gap-4">
          <div
            className={`flex min-w-0 items-center gap-2.5 ${
              settings.headerStyle === "centered-logo" ? "md:order-2" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1f1b16]/12 text-[#1f1b16] xl:hidden cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4 stroke-[1.5]" />
            </button>

            <Link
              href="/"
              className="flex min-w-0 items-center gap-2.5"
              style={{ color: "var(--header-text)" }}
            >
              {to.logoUrl?.trim() ? (
                <>
                  <img
                    src={to.logoUrl.trim()}
                    alt={settings.brandName}
                    style={{
                      height: `${Math.min(36, to.logoHeightPx || 36)}px`,
                      width: `${Math.min(36, to.logoHeightPx || 36)}px`,
                    }}
                    className="h-9 w-9 shrink-0 rounded-full border border-[#1f1b16]/12 object-cover"
                  />
                  <span className="text-lg font-medium tracking-tight text-[#1f1b16] sm:text-xl">
                    {brandWord}
                  </span>
                </>
              ) : (
                <span className="text-lg font-medium tracking-tight text-[#1f1b16] sm:text-xl">
                  {brandWord}
                </span>
              )}
            </Link>
          </div>

          {/* Search Bar */}
          <div
            ref={searchRef}
            className={`relative hidden flex-1 max-w-xl md:block ${
              settings.headerStyle === "centered-logo"
                ? "md:order-1 md:max-w-sm"
                : ""
            }`}
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-[#7b7266]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setSearchOpen(true);
                }}
                placeholder={lang === "bn" ? t("searchPlaceholder") : "Search"}
                className="h-10 w-full rounded-lg border border-[#1f1b16]/10 bg-[#f7f4ee] pl-10 pr-9 text-sm text-[#1f1b16] placeholder:text-[#7b7266] focus:border-[#576335] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setSearchOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7b7266] hover:text-[#1f1b16] cursor-pointer"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              )}
            </form>

            {searchOpen && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-[#5e554a]">
                    No products matched &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <div className="divide-y divide-[#1f1b16]/6">
                    {searchResults.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-150 hover:bg-[#f7f4ee]"
                      >
                        <img
                          src={p.primaryImage}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg bg-[#f7f4ee] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#1f1b16]">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#7b7266]">
                            {p.categoryName}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#1f1b16] tabular-nums">
                          {formatPrice(p.salePriceUsd ?? p.priceUsd)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full bg-[#f7f4ee] px-4 py-2.5 text-center text-xs font-medium text-[#576335] hover:underline cursor-pointer"
                    >
                      View all results in Shop
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Meta Actions */}
          <div className="flex items-center gap-4 sm:gap-5 md:order-3">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              className="rounded-[6px] border border-[#1f1b16]/12 px-2 py-1 text-xs font-medium text-[#1f1b16] md:hidden cursor-pointer"
            >
              {lang === "en" ? "বাংলা" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative flex items-center gap-1.5 text-[#1f1b16] transition-colors duration-150 hover:text-[var(--primary-color)] cursor-pointer"
              title="Bag"
            >
              <ShoppingCart className="h-[18px] w-[18px] stroke-[1.5] text-[#5e554a]" />
              <span className="font-mono text-xs font-medium text-[#1f1b16] tabular-nums">
                {cartCount}
              </span>
            </button>

            {to.enableCompare && (
              <Link
                href="/compare"
                className="relative hidden items-center gap-1 text-[#1f1b16] transition-colors duration-150 hover:text-[var(--primary-color)] sm:flex"
                title="Compare"
              >
                <ArrowLeftRight className="h-[18px] w-[18px] stroke-[1.5] text-[#5e554a]" />
                {compareIds.length > 0 && (
                  <span className="font-mono text-xs text-[#7b7266] tabular-nums">
                    {compareIds.length}
                  </span>
                )}
              </Link>
            )}

            {to.enableWishlist && (
              <Link
                href="/wishlist"
                className="relative hidden items-center gap-1 text-[#1f1b16] transition-colors duration-150 hover:text-[var(--primary-color)] sm:flex"
                title="Wishlist"
              >
                <Heart className="h-[18px] w-[18px] stroke-[1.5] text-[#5e554a]" />
                {wishlistIds.length > 0 && (
                  <span className="font-mono text-xs text-[#7b7266] tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
            )}

            <Link
              href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"}
              className="flex items-center gap-1.5 text-sm font-medium text-[#5e554a] transition-colors duration-150 hover:text-[#1f1b16]"
              title={user ? user.name : "Account"}
            >
              <User className="h-[18px] w-[18px] stroke-[1.5]" />
              <span className="hidden lg:inline">
                {user ? user.name.split(" ")[0] : t("account")}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Navigation Row */}
      <div className="hidden border-t border-[#1f1b16]/6 xl:block">
        <div className="velora-container flex h-11 items-center justify-between">
          <div className="flex items-center gap-8">
            <div ref={catDropdownRef} className="relative w-52">
              <button
                type="button"
                onClick={() => setCatMenuOpen((v) => !v)}
                className="flex h-8 w-full items-center justify-between rounded-lg bg-[var(--primary-color)] px-3.5 text-xs font-medium text-[#efe9de] transition-opacity duration-150 hover:opacity-90 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Menu className="h-4 w-4 stroke-[1.5]" />
                  <span>{t("categoriesBtn")}</span>
                </span>
                {(!isHome || (to.heroMode || "hanger-rack") === "hanger-rack") && (
                  <ChevronDown
                    className={`h-3.5 w-3.5 stroke-[1.5] transition-transform duration-150 ${
                      catMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                )}
              </button>

              {(!isHome || (to.heroMode || "hanger-rack") === "hanger-rack") &&
                catMenuOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-xl border border-[#1f1b16]/10 bg-white py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                    <CategoryMenuList
                      categories={headerCats}
                      onSelect={() => setCatMenuOpen(false)}
                    />
                  </div>
                )}
            </div>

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
                    className={`py-2 text-sm font-medium transition-colors duration-150 hover:text-[var(--header-hover)] ${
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

          <a
            href={`tel:${settings.hotline}`}
            className="flex items-center gap-2 font-mono text-xs font-medium text-[#5e554a] tabular-nums hover:text-[#1f1b16]"
          >
            <Phone className="h-3.5 w-3.5 stroke-[1.5] text-[#7b7266]" />
            <span>{settings.hotline}</span>
          </a>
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
    <ul className="divide-y divide-[#1f1b16]/6">
      {categories.map((cat) => (
        <li key={cat.id} className="group/cat relative">
          <Link
            href={`/shop?category=${cat.slug}`}
            onClick={onSelect}
            className="flex h-9 items-center justify-between px-4 text-sm font-normal text-[#1f1b16] transition-colors duration-150 hover:bg-[#f7f4ee] hover:text-[var(--primary-color)]"
          >
            <span>{cat.name}</span>
            {cat.children && cat.children.length > 0 && (
              <ChevronRight className="h-3.5 w-3.5 stroke-[1.5] text-[#7b7266]" />
            )}
          </Link>

          {cat.children && cat.children.length > 0 && (
            <div className="invisible absolute left-full top-0 z-[70] w-60 rounded-xl border border-[#1f1b16]/10 bg-white p-2 opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-opacity duration-150 group-hover/cat:visible group-hover/cat:opacity-100">
              <div className="mb-2 flex items-center gap-2.5 border-b border-[#1f1b16]/6 px-2 pb-2">
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="h-8 w-8 rounded-lg bg-[#f7f4ee] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[#1f1b16]">
                    {cat.name}
                  </p>
                  <p className="font-mono text-[11px] text-[#7b7266] tabular-nums">
                    {cat.productCount} styles
                  </p>
                </div>
              </div>
              <div className="space-y-0.5">
                {cat.children.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/shop?category=${sub.slug}`}
                    onClick={onSelect}
                    className="flex h-8 items-center justify-between rounded-lg px-2 text-xs text-[#1f1b16] transition-colors duration-150 hover:bg-[#f7f4ee] hover:text-[var(--primary-color)]"
                  >
                    <span>{sub.name}</span>
                    {sub.productCount > 0 && (
                      <span className="font-mono text-[11px] text-[#7b7266] tabular-nums">
                        {sub.productCount}
                      </span>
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
