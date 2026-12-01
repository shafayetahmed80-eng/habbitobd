"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  formatMoney,
  convertMoney,
  type CurrencyCode,
} from "@/lib/currency";
import {
  TRANSLATIONS,
  type LangCode,
  type TranslationKey,
} from "@/lib/i18n";
import { NewsletterPopup } from "@/components/NewsletterPopup";
import { SalePopup } from "@/components/SalePopup";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { ScrollToTop } from "@/components/ScrollToTop";
import {
  getCartItemKey,
  type CartItem,
  type CategoryDTO,
  type ProductDTO,
  type StoreSettingDTO,
} from "@/lib/types";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "ADMIN" | "CUSTOMER";
  avatar?: string | null;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  settings: StoreSettingDTO;
  categories: CategoryDTO[];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: TranslationKey) => string;
  formatPrice: (usd: number) => string;
  convertPrice: (usd: number) => number;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalUsd: number;
  autoPromo: { code: string; discountUsd: number } | null;
  bulkDiscountUsd: number;
  addToCart: (
    product: ProductDTO,
    qty?: number,
    options?: {
      color?: string;
      size?: string;
      addOns?: string[];
      customNote?: string;
      openDrawer?: boolean;
    }
  ) => void;
  updateCartQty: (
    productId: string,
    qty: number,
    color?: string,
    size?: string,
    lineKey?: string
  ) => void;
  removeFromCart: (
    productId: string,
    color?: string,
    size?: string,
    lineKey?: string
  ) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (product: ProductDTO) => void;
  isInWishlist: (productId: string) => boolean;
  compareIds: string[];
  toggleCompare: (product: ProductDTO) => void;
  isInCompare: (productId: string) => boolean;
  isCartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  quickViewProduct: ProductDTO | null;
  setQuickViewProduct: (p: ProductDTO | null) => void;
  user: AuthUser | null;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "habbito_cart_v2";
const WISHLIST_KEY = "habbito_wishlist_v1";
const COMPARE_KEY = "habbito_compare_v1";
const LANG_KEY = "habbito_lang_v1";

export function StoreProvider({
  children,
  initialSettings,
  initialCategories,
}: {
  children: React.ReactNode;
  initialSettings: StoreSettingDTO;
  initialCategories: CategoryDTO[];
}) {
  const [settings] = useState<StoreSettingDTO>(initialSettings);
  const [categories] = useState<CategoryDTO[]>(initialCategories);
  const [currency] = useState<CurrencyCode>("BDT");
  const [lang, setLangState] = useState<LangCode>("en");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(
    null
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [autoPromo, setAutoPromo] = useState<{
    code: string;
    discountUsd: number;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const notify = useCallback(
    (text: string, tone: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const resolvedUser = data.user ?? null;
        setUser(resolvedUser);
        if (resolvedUser) {
          let localIds: string[] = [];
          try {
            localIds = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
          } catch {
            localIds = [];
          }
          const wRes = await fetch("/api/account/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productIds: localIds }),
          }).catch(() => null);
          if (wRes && wRes.ok) {
            const wData = await wRes.json();
            if (Array.isArray(wData.productIds)) {
              setWishlistIds(wData.productIds);
            }
          }
        }
      }
    } catch {
      // ignore network glitches on initial mount
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) setWishlistIds(JSON.parse(savedWish));

      const savedComp = localStorage.getItem(COMPARE_KEY);
      if (savedComp) setCompareIds(JSON.parse(savedComp));

      localStorage.removeItem("habbito_currency_v1");

      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "en" || savedLang === "bn") {
        setLangState(savedLang);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
  }, [compareIds, hydrated]);

  const setCurrency = useCallback((_c: CurrencyCode) => {
    // Storefront is locked strictly to BDT (৳)
  }, []);

  const setLang = useCallback((l: LangCode) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key],
    [lang]
  );

  const formatPrice = useCallback(
    (usd: number) => formatMoney(usd, currency, settings.usdToBdtRate),
    [currency, settings.usdToBdtRate]
  );

  const convertPrice = useCallback(
    (usd: number) => convertMoney(usd, currency, settings.usdToBdtRate),
    [currency, settings.usdToBdtRate]
  );

  const addToCart = useCallback(
    (
      product: ProductDTO,
      qty = 1,
      options?: {
        color?: string;
        size?: string;
        addOns?: string[];
        customNote?: string;
        openDrawer?: boolean;
      }
    ) => {
      if (product.stock <= 0) {
        notify("This product is currently out of stock.", "error");
        return;
      }

      const selectedColor =
        options?.color ?? product.colors[0]?.name ?? undefined;
      const selectedSize = options?.size ?? product.sizes[0] ?? undefined;
      const selectedAddOns = (options?.addOns ?? [])
        .map((a) => a.trim())
        .filter(Boolean);
      const customNote = options?.customNote?.trim() || undefined;
      const addOnExtra = selectedAddOns.reduce((sum, label) => {
        const match = product.addOnOptions.find((o) => o.label === label);
        return sum + (match ? Number(match.extraUsd) || 0 : 0);
      }, 0);
      const basePrice = product.salePriceUsd ?? product.priceUsd;
      const unitPriceUsd = Number((basePrice + addOnExtra).toFixed(2));
      const incomingKey = getCartItemKey({
        productId: product.id,
        selectedColor,
        selectedSize,
        selectedAddOns,
        customNote,
      });

      setCart((prev) => {
        const idx = prev.findIndex((i) => getCartItemKey(i) === incomingKey);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.primaryImage,
            unitPriceUsd,
            originalPriceUsd: product.priceUsd + addOnExtra,
            quantity: Math.min(product.stock, qty),
            stock: product.stock,
            selectedColor,
            selectedSize,
            ...(selectedAddOns.length > 0 ? { selectedAddOns } : {}),
            ...(customNote ? { customNote } : {}),
          },
        ];
      });

      notify(`Added "${product.name}" to your bag.`);
      if (options?.openDrawer !== false) {
        setCartDrawerOpen(true);
      }
    },
    [notify]
  );

  const updateCartQty = useCallback(
    (
      productId: string,
      qty: number,
      color?: string,
      size?: string,
      lineKey?: string
    ) => {
      const matches = (i: CartItem) =>
        lineKey
          ? getCartItemKey(i) === lineKey
          : i.productId === productId &&
            i.selectedColor === color &&
            i.selectedSize === size;

      if (qty <= 0) {
        setCart((prev) => prev.filter((i) => !matches(i)));
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          matches(i) ? { ...i, quantity: Math.min(i.stock, qty) } : i
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, color?: string, size?: string, lineKey?: string) => {
      setCart((prev) =>
        prev.filter((i) =>
          lineKey
            ? getCartItemKey(i) !== lineKey
            : !(
                i.productId === productId &&
                i.selectedColor === color &&
                i.selectedSize === size
              )
        )
      );
      notify("Item removed from bag.", "info");
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (product: ProductDTO) => {
      setWishlistIds((prev) => {
        if (prev.includes(product.id)) {
          notify(`Removed "${product.name}" from wishlist.`, "info");
          return prev.filter((id) => id !== product.id);
        }
        notify(`Saved "${product.name}" to wishlist.`);
        return [...prev, product.id];
      });
      if (user) {
        fetch("/api/account/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toggleProductId: product.id }),
        }).catch(() => {});
      }
    },
    [notify, user]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleCompare = useCallback(
    (product: ProductDTO) => {
      setCompareIds((prev) => {
        if (prev.includes(product.id)) {
          notify(`Removed "${product.name}" from compare.`, "info");
          return prev.filter((id) => id !== product.id);
        }
        if (prev.length >= 4) {
          notify("Compare up to 4 products at a time.", "error");
          return prev;
        }
        notify(`Added "${product.name}" to compare list.`);
        return [...prev, product.id];
      });
    },
    [notify]
  );

  const isInCompare = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    notify("Signed out successfully.", "info");
  }, [notify]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.quantity, 0),
    [cart]
  );

  const cartSubtotalUsd = useMemo(
    () =>
      Number(
        cart
          .reduce((sum, i) => sum + i.unitPriceUsd * i.quantity, 0)
          .toFixed(2)
      ),
    [cart]
  );

  useEffect(() => {
    if (cartSubtotalUsd <= 0) {
      setAutoPromo(null);
      return;
    }
    let ignore = false;
    fetch(`/api/coupons/validate?subtotalUsd=${cartSubtotalUsd}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!ignore) setAutoPromo(d?.autoPromo ?? null);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [cartSubtotalUsd]);

  const bulkMinQty = settings.themeOptions.bulkDiscountMinQty || 0;
  const bulkPct = settings.themeOptions.bulkDiscountPercent || 0;
  const bulkDiscountUsd = useMemo(() => {
    if (bulkMinQty <= 0 || bulkPct <= 0 || cartCount < bulkMinQty) return 0;
    const netAfterCoupon = Math.max(
      0,
      cartSubtotalUsd - (autoPromo?.discountUsd ?? 0)
    );
    return Number(((netAfterCoupon * bulkPct) / 100).toFixed(2));
  }, [bulkMinQty, bulkPct, cartCount, cartSubtotalUsd, autoPromo]);

  useEffect(() => {
    if (!hydrated || !user?.email) return;
    const timer = setTimeout(() => {
      fetch("/api/abandoned-carts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          customerName: user.name,
          customerPhone: user.phone || undefined,
          subtotalUsd: cartSubtotalUsd,
          itemCount: cartCount,
          items: cart.map((i) => ({
            name: i.name,
            quantity: i.quantity,
            unitPriceUsd: i.unitPriceUsd,
            selectedSize: i.selectedSize,
            selectedColor: i.selectedColor,
          })),
        }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [hydrated, user, cart, cartCount, cartSubtotalUsd]);

  const value: StoreContextValue = {
    settings,
    categories,
    currency,
    setCurrency,
    lang,
    setLang,
    t,
    formatPrice,
    convertPrice,
    cart,
    cartCount,
    cartSubtotalUsd,
    autoPromo,
    bulkDiscountUsd,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlistIds,
    toggleWishlist,
    isInWishlist,
    compareIds,
    toggleCompare,
    isInCompare,
    isCartDrawerOpen,
    setCartDrawerOpen,
    isMobileMenuOpen,
    setMobileMenuOpen,
    quickViewProduct,
    setQuickViewProduct,
    user,
    refreshUser,
    logout,
    notify,
  };

  const to = settings.themeOptions;
  const darkPreset = settings.footerTheme === "dark";
  const footerBg =
    darkPreset && to.footerBgColor === "#f8f8f8" ? "#040404" : to.footerBgColor;
  const footerText =
    darkPreset && to.footerTextColor === "#040404" ? "#ffffff" : to.footerTextColor;
  const footerMuted =
    darkPreset && to.footerMutedColor === "#686666" ? "#a3a3a3" : to.footerMutedColor;
  const footerBorder =
    darkPreset && to.footerBorderColor === "#e0e0e0" ? "#282828" : to.footerBorderColor;
  const footerBottomBg =
    darkPreset && to.footerBottomBgColor === "#ededed" ? "#111111" : to.footerBottomBgColor;

  const [preloaderDone, setPreloaderDone] = useState(!to.preloaderEnabled);
  useEffect(() => {
    if (!to.preloaderEnabled) {
      setPreloaderDone(true);
      return;
    }
    const timer = setTimeout(() => setPreloaderDone(true), 450);
    return () => clearTimeout(timer);
  }, [to.preloaderEnabled]);

  return (
    <StoreContext.Provider value={value}>
      <div
        style={
          {
            "--primary-color": settings.primaryColor || "#576335",
            "--header-bg": to.headerBgColor || "#ffffff",
            "--header-text": to.headerTextColor || "#181a15",
            "--header-hover": to.headerMenuHoverColor || settings.primaryColor || "#576335",
            "--footer-bg": footerBg,
            "--footer-text": footerText,
            "--footer-muted": footerMuted,
            "--footer-border": footerBorder,
            "--footer-bottom-bg": footerBottomBg,
          } as React.CSSProperties
        }
      >
        {settings.customCss?.trim() && (
          <style id="velora-custom-css">{settings.customCss}</style>
        )}

        {!preloaderDone && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm transition-opacity duration-300"
          >
            <p className="text-2xl font-bold tracking-tight text-[#040404]">
              {settings.brandName.toLowerCase()}
              <span className="text-[var(--primary-color)]">.</span>
            </p>
            <div className="mt-3 h-1 w-32 overflow-hidden rounded-full bg-neutral-200">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--primary-color)]" />
            </div>
          </div>
        )}

        {children}

        {settings.enableNewsletterPopup && <NewsletterPopup />}
        {settings.enableSalePopup && <SalePopup />}
        {settings.enableCookieBanner && <CookieConsentBanner />}
        <ScrollToTop />

        {/* Habbito Direct WhatsApp Support Floating Pill */}
        <a
          href={`https://wa.me/88${settings.hotline.replace(/\D/g, "").replace(/^88/, "")}?text=${encodeURIComponent(
            "Assalamu Alaikum Habbito! I need assistance with an order."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Habbito on WhatsApp"
          className="fixed bottom-[70px] right-4 z-[60] inline-flex items-center gap-2 rounded-full border border-[#c99a63]/55 bg-[#181a15]/95 px-3.5 py-2 text-xs font-semibold text-[#e6dfd3] shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#c99a63] hover:bg-[#576335] xl:bottom-6 xl:right-6"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">WhatsApp · {settings.hotline}</span>
          <span className="sm:hidden">WhatsApp</span>
        </a>

        {/* Toast Notifications (Bottom-Left so CartDrawer & Header remain clear) */}
        <div className="fixed bottom-20 left-4 z-[95] flex flex-col gap-2 sm:bottom-6 sm:left-6">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`animate-toast rounded-lg px-4 py-3 text-sm font-medium text-white shadow-xl ${
                t.tone === "error"
                  ? "bg-red-600"
                  : t.tone === "info"
                  ? "bg-neutral-900"
                  : "bg-[#040404]"
              }`}
            >
              <span className="inline-block mr-2 text-[var(--primary-color)]">
                ●
              </span>
              {t.text}
            </div>
          ))}
        </div>
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
