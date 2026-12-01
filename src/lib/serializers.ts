import type {
  Category,
  Product,
  Brand,
  Review,
  StoreSetting,
} from "@prisma/client";
import {
  DEFAULT_THEME_OPTIONS,
  type CategoryDTO,
  type ProductAddOnOption,
  type ProductColorOption,
  type ProductDTO,
  type ProductSpecOption,
  type ProductVariantItem,
  type StoreSettingDTO,
  type ThemeOptionsDTO,
} from "./types";
import type { CurrencyCode } from "./currency";

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function serializeSetting(s: StoreSetting): StoreSettingDTO {
  return {
    id: s.id,
    brandName: s.brandName,
    brandTagline: s.brandTagline,
    announcementText: s.announcementText,
    announcementLinkText: s.announcementLinkText,
    announcementLinkUrl: s.announcementLinkUrl,
    primaryColor: s.primaryColor,
    hotline: s.hotline,
    email: s.email,
    address: s.address,
    footerAbout: s.footerAbout,
    copyrightText: s.copyrightText,
    defaultCurrency: "BDT" as CurrencyCode,
    usdToBdtRate: s.usdToBdtRate,
    freeShippingThreshold: s.freeShippingThreshold,
    shippingFeeUsd: s.shippingFeeUsd,
    taxRatePercent: s.taxRatePercent,
    enableReturns: s.enableReturns,
    socialHandle: s.socialHandle,
    socialLinks: safeJsonParse<Record<string, string>>(s.socialLinksJson, {}),
    headerStyle: (
      s.headerStyle === "default" || s.headerStyle === "centered-logo"
        ? s.headerStyle
        : "collapsed"
    ) as "collapsed" | "default" | "centered-logo",
    footerTheme: (s.footerTheme === "dark" ? "dark" : "light") as "light" | "dark",
    gaMeasurementId: s.gaMeasurementId ?? null,
    enableCookieBanner: s.enableCookieBanner,
    enableSalePopup: s.enableSalePopup,
    enableNewsletterPopup: s.enableNewsletterPopup,
    themeOptions: {
      ...DEFAULT_THEME_OPTIONS,
      ...safeJsonParse<Partial<ThemeOptionsDTO>>(s.themeOptionsJson, {}),
    },
    customCss: s.customCss || "",
  };
}

export function serializeProduct(
  p: Product & {
    category: Category;
    brand: Brand | null;
    reviews?: Pick<Review, "rating">[];
  }
): ProductDTO {
  const reviews = p.reviews ?? [];
  const reviewCount = reviews.length;
  const reviewAvg =
    reviewCount > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : 5;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: p.description,
    priceUsd: p.priceUsd,
    salePriceUsd: p.salePriceUsd,
    stock: p.stock,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
    isHot: p.isHot,
    badgeText: p.badgeText,
    primaryImage: p.primaryImage,
    secondaryImage: p.secondaryImage,
    galleryImages: safeJsonParse<string[]>(p.galleryImages, [p.primaryImage]),
    colors: safeJsonParse<ProductColorOption[]>(p.colorsJson, []),
    sizes: safeJsonParse<string[]>(p.sizesJson, []),
    specs: safeJsonParse<ProductSpecOption[]>(p.specsJson, []),
    variantMatrix: safeJsonParse<ProductVariantItem[]>(p.variantMatrixJson, []),
    collectionTag: p.collectionTag,
    crossSaleIds: safeJsonParse<string[]>(p.crossSaleIds, []),
    tags: (p.tagsCsv || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    videoUrl: p.videoUrl ?? null,
    addOnOptions: safeJsonParse<ProductAddOnOption[]>(p.addOnOptionsJson, []),
    isDigital: p.isDigital,
    digitalFileUrl: p.digitalFileUrl ?? null,
    status: p.status,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    categorySlug: p.category.slug,
    brandId: p.brandId,
    brandName: p.brand?.name ?? null,
    reviewCount,
    reviewAvg,
  };
}

export function serializeCategoryTree(
  categories: (Category & {
    _count?: { products: number };
  })[]
): CategoryDTO[] {
  const map = new Map<string, CategoryDTO>();
  for (const c of categories) {
    map.set(c.id, {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      iconName: c.iconName,
      imageUrl: c.imageUrl,
      parentId: c.parentId,
      isFeatured: c.isFeatured,
      sortOrder: c.sortOrder,
      productCount: c._count?.products ?? 0,
      children: [],
    });
  }

  const roots: CategoryDTO[] = [];
  for (const dto of map.values()) {
    if (dto.parentId && map.has(dto.parentId)) {
      map.get(dto.parentId)!.children!.push(dto);
    } else {
      roots.push(dto);
    }
  }
  return roots.sort((a, b) => a.sortOrder - b.sortOrder);
}
