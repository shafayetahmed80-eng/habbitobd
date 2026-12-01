import type { CurrencyCode } from "./currency";

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductSpecOption {
  label: string;
  value: string;
}

export interface ProductAddOnOption {
  label: string;
  extraUsd: number;
}

export interface ProductVariantItem {
  color: string;
  size: string;
  stock: number;
  imageUrl?: string;
}

export interface ThemeOptionsDTO {
  logoUrl: string;
  logoHeightPx: number;
  faviconUrl: string;
  stickyHeader: boolean;
  bottomMobileMenu: boolean;
  bottomMobileMenuShowLabel: boolean;
  collapsingHomeCategories: boolean;
  headerBgColor: string;
  headerTextColor: string;
  headerMenuHoverColor: string;
  footerBgColor: string;
  footerTextColor: string;
  footerMutedColor: string;
  footerBorderColor: string;
  footerBottomBgColor: string;
  breadcrumbBgColor: string;
  breadcrumbBgImage: string;
  defaultProductLayout: "grid" | "list";
  shopSidebarLayout: "left" | "right";
  productsPerRow: 3 | 4 | 5;
  productsPerPage: number;
  headerCategoriesLimit: number;
  productGalleryStyle: "vertical" | "horizontal";
  enableQuickView: boolean;
  enableWishlist: boolean;
  enableCompare: boolean;
  cartFooterNote: string;
  newsletterSubtitle: string;
  newsletterTitle: string;
  newsletterDesc: string;
  cookieMessage: string;
  cookieButtonText: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoIndex: boolean;
  preloaderEnabled: boolean;
  homePreset: "wooden" | "fashion" | "furniture" | "cosmetics" | "grocery";
  heroMode: "hanger-rack" | "classic-slider";
  heroStudioTheme: "stone-light" | "obsidian-dark";
  heroRackTitle: string;
  announcementsList: string[];
  sslcommerzEnabled: boolean;
  stripeEnabled: boolean;
  bulkDiscountMinQty: number;
  bulkDiscountPercent: number;
}

export const DEFAULT_THEME_OPTIONS: ThemeOptionsDTO = {
  logoUrl: "/images/habbito/brand/habbito-logo.jpg",
  logoHeightPx: 40,
  faviconUrl: "/images/habbito/brand/habbito-logo.jpg",
  stickyHeader: true,
  bottomMobileMenu: true,
  bottomMobileMenuShowLabel: true,
  collapsingHomeCategories: false,
  headerBgColor: "#ffffff",
  headerTextColor: "#181a15",
  headerMenuHoverColor: "#576335",
  footerBgColor: "#181a15",
  footerTextColor: "#f5f3ee",
  footerMutedColor: "#a8a499",
  footerBorderColor: "#2b2f24",
  footerBottomBgColor: "#10120e",
  breadcrumbBgColor: "#f7f5f0",
  breadcrumbBgImage: "",
  defaultProductLayout: "grid",
  shopSidebarLayout: "left",
  productsPerRow: 4,
  productsPerPage: 16,
  headerCategoriesLimit: 10,
  productGalleryStyle: "vertical",
  enableQuickView: true,
  enableWishlist: true,
  enableCompare: true,
  cartFooterNote:
    "Free shipping over ৳2,000 across Bangladesh · Free In-Store Pickup at Bahaddarhat, Chattogram",
  newsletterSubtitle: "Habbito Club",
  newsletterTitle: "Fulfill Your Habit — Get 10% Off",
  newsletterDesc:
    "Join 12,000+ Habbito streetwear insiders for upcoming Winter Drops, combo offers, and code HABBITO10.",
  cookieMessage:
    "We use essential cookies to keep your shopping bag, sizes, and BDT currency preferences saved cleanly.",
  cookieButtonText: "Accept",
  seoTitle: "Habbito — Style • Comfort • Elegance | Streetwear & Clothing Bangladesh",
  seoDescription:
    "Shop Contrast & Stone Acid Wash Hoodies, Raglan Piped Oversized Tees, Piphen Imported Terry Baggy Sweatpants, Shirts & Exclusive Combos at Habbito BD.",
  seoKeywords:
    "Habbito, habbitobd, habbitoclothing, streetwear bangladesh, acid wash hoodie bd, oversized t-shirt chattogram, piphen sweatpants",
  seoIndex: true,
  preloaderEnabled: false,
  homePreset: "fashion",
  heroMode: "hanger-rack",
  heroStudioTheme: "stone-light",
  heroRackTitle: "NEW ARRIVALS // STUDIO RACK",
  announcementsList: [
    "Outlet 01: Khaja Road, Khorompara Mor, Bahaddarhat, Chattogram (Open Daily till 11 PM)",
    "Free Shipping on Orders Over ৳2,000 · Cash on Delivery All Over Bangladesh",
  ],
  sslcommerzEnabled: false,
  stripeEnabled: false,
  bulkDiscountMinQty: 3,
  bulkDiscountPercent: 5,
};

export interface StoreSettingDTO {
  id: string;
  brandName: string;
  brandTagline: string;
  announcementText: string;
  announcementLinkText: string;
  announcementLinkUrl: string;
  primaryColor: string;
  hotline: string;
  email: string;
  address: string;
  footerAbout: string;
  copyrightText: string;
  defaultCurrency: CurrencyCode;
  usdToBdtRate: number;
  freeShippingThreshold: number;
  shippingFeeUsd: number;
  taxRatePercent: number;
  enableReturns: boolean;
  socialHandle: string;
  socialLinks: Record<string, string>;
  headerStyle: "collapsed" | "default" | "centered-logo";
  footerTheme: "light" | "dark";
  gaMeasurementId: string | null;
  enableCookieBanner: boolean;
  enableSalePopup: boolean;
  enableNewsletterPopup: boolean;
  themeOptions: ThemeOptionsDTO;
  customCss: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconName: string;
  imageUrl: string | null;
  parentId: string | null;
  isFeatured: boolean;
  sortOrder: number;
  productCount: number;
  children?: CategoryDTO[];
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  priceUsd: number;
  salePriceUsd: number | null;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  isHot: boolean;
  badgeText: string | null;
  primaryImage: string;
  secondaryImage: string | null;
  galleryImages: string[];
  colors: ProductColorOption[];
  sizes: string[];
  specs: ProductSpecOption[];
  variantMatrix: ProductVariantItem[];
  collectionTag: string;
  crossSaleIds: string[];
  tags: string[];
  videoUrl: string | null;
  addOnOptions: ProductAddOnOption[];
  isDigital: boolean;
  digitalFileUrl: string | null;
  status: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  brandId: string | null;
  brandName: string | null;
  reviewCount: number;
  reviewAvg: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  unitPriceUsd: number;
  originalPriceUsd: number;
  quantity: number;
  stock: number;
  selectedColor?: string;
  selectedSize?: string;
  selectedAddOns?: string[];
  customNote?: string;
}

export function getCartItemKey(item: {
  productId: string;
  selectedColor?: string;
  selectedSize?: string;
  selectedAddOns?: string[];
  customNote?: string;
}): string {
  const addOnsKey = item.selectedAddOns?.length
    ? [...item.selectedAddOns].sort().join(",")
    : "";
  const noteKey = item.customNote?.trim() || "";
  return `${item.productId}::${item.selectedColor ?? ""}::${item.selectedSize ?? ""}::${addOnsKey}::${noteKey}`;
}
