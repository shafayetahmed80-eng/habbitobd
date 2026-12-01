"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Heart,
  Home,
  LayoutGrid,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO } from "@/lib/types";

export function MobileNav({ categories }: { categories?: CategoryDTO[] }) {
  const {
    settings,
    categories: contextCategories,
    isMobileMenuOpen,
    setMobileMenuOpen,
    setCartDrawerOpen,
    cartCount,
    wishlistIds,
    user,
  } = useStore();

  const resolvedCategories =
    categories && categories.length > 0 ? categories : contextCategories;

  const [tab, setTab] = useState<"menu" | "categories">("menu");

  const close = () => setMobileMenuOpen(false);

  return (
    <>
      {/* Slide-out Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[85] flex xl:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={close}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7e7e7] px-5 py-4">
              <span className="text-xl font-bold text-[#040404]">
                {settings.brandName.toLowerCase()}
                <span className="text-[var(--primary-color)]">.</span>
              </span>
              <button
                type="button"
                onClick={close}
                className="rounded p-1.5 text-[#686666] hover:bg-[#f8f8f8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 border-b border-[#e7e7e7] text-xs font-semibold uppercase tracking-wide">
              <button
                type="button"
                onClick={() => setTab("menu")}
                className={`py-3 transition ${
                  tab === "menu"
                    ? "border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]"
                    : "text-[#686666]"
                }`}
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => setTab("categories")}
                className={`py-3 transition ${
                  tab === "categories"
                    ? "border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]"
                    : "text-[#686666]"
                }`}
              >
                Categories
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {tab === "menu" ? (
                <nav className="flex flex-col space-y-1">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/shop", label: "Shop All" },
                    { href: "/shop?filter=on-sale", label: "Flash Deals" },
                    { href: "/track-order", label: "Track Order" },
                    { href: "/blog", label: "Blog & Insights" },
                    { href: "/about", label: "About Us" },
                    { href: "/faqs", label: "FAQs" },
                    { href: "/contact", label: "Contact" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={close}
                      className="rounded-md px-3 py-2.5 text-sm font-medium text-[#040404] hover:bg-[#f8f8f8] hover:text-[var(--primary-color)]"
                    >
                      {link.label}
                    </Link>
                  ))}
                  {user?.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={close}
                      className="mt-2 inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)]/10 px-3 py-2.5 text-sm font-semibold text-[var(--primary-color)]"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Owner Admin Panel
                    </Link>
                  )}
                </nav>
              ) : (
                <div className="flex flex-col space-y-1">
                  {resolvedCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      onClick={close}
                      className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-[#040404] hover:bg-[#f8f8f8] hover:text-[var(--primary-color)]"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-[#999999]">
                        {cat.productCount}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Ninico Fixed Bottom Mobile Bar */}
      {settings.themeOptions.bottomMobileMenu && (
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#e7e7e7] bg-white py-2.5 text-[11px] font-medium text-[#686666] shadow-lg xl:hidden">
          <Link
            href="/"
            aria-label="Home"
            className="flex flex-col items-center gap-0.5 hover:text-[var(--primary-color)]"
          >
            <Home className="h-4 w-4" />
            {settings.themeOptions.bottomMobileMenuShowLabel && <span>Home</span>}
          </Link>
          <button
            type="button"
            aria-label="Categories"
            onClick={() => {
              setTab("categories");
              setMobileMenuOpen(true);
            }}
            className="flex flex-col items-center gap-0.5 hover:text-[var(--primary-color)]"
          >
            <LayoutGrid className="h-4 w-4" />
            {settings.themeOptions.bottomMobileMenuShowLabel && <span>Categories</span>}
          </button>
          <button
            type="button"
            aria-label="Cart"
            onClick={() => setCartDrawerOpen(true)}
            className="relative flex flex-col items-center gap-0.5 hover:text-[var(--primary-color)]"
          >
            <div className="relative">
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--primary-color)] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </div>
            {settings.themeOptions.bottomMobileMenuShowLabel && <span>Cart</span>}
          </button>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex flex-col items-center gap-0.5 hover:text-[var(--primary-color)]"
          >
            <div className="relative">
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--primary-color)] px-1 text-[9px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </div>
            {settings.themeOptions.bottomMobileMenuShowLabel && <span>Wishlist</span>}
          </Link>
          <Link
            href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"}
            aria-label="Account"
            className="flex flex-col items-center gap-0.5 hover:text-[var(--primary-color)]"
          >
            <User className="h-4 w-4" />
            {settings.themeOptions.bottomMobileMenuShowLabel && <span>Account</span>}
          </Link>
        </nav>
      )}
    </>
  );
}
