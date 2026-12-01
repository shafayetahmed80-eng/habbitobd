import { prisma } from "./prisma";
import {
  serializeCategoryTree,
  serializeProduct,
  serializeSetting,
} from "./serializers";
import { DEFAULT_THEME_OPTIONS, type StoreSettingDTO } from "./types";

const DEFAULT_SETTINGS_FALLBACK: StoreSettingDTO = {
  id: "default",
  brandName: "Habbito",
  brandTagline: "STYLE • COMFORT • ELEGANCE",
  announcementText:
    "Sometimes satisfaction requires fulfilling your habits — New Season & Winter Drop Live",
  announcementLinkText: "Explore Drop",
  announcementLinkUrl: "/shop",
  primaryColor: "#576335",
  hotline: "01716-863259",
  email: "habbitoclothing@gmail.com",
  address: "Outlet 01 — Khaja Road, Khorompara Mor, Bahaddarhat, Chattogram 4212",
  footerAbout:
    "Sometimes satisfaction requires fulfilling your habits. Minimalist-luxe & urban streetwear crafted for Style, Comfort, and Elegance across Bangladesh.",
  copyrightText:
    "© 2026 Habbito Clothing (habbitobd.com). All Rights Reserved.",
  defaultCurrency: "BDT",
  usdToBdtRate: 1,
  freeShippingThreshold: 2000,
  shippingFeeUsd: 120,
  taxRatePercent: 0,
  enableReturns: true,
  socialHandle: "@habbitoclothing",
  socialLinks: {
    facebook: "https://www.facebook.com/habbitoclothing/",
    instagram: "https://www.instagram.com/habbito__",
  },
  headerStyle: "default",
  footerTheme: "dark",
  gaMeasurementId: null,
  enableCookieBanner: true,
  enableSalePopup: true,
  enableNewsletterPopup: false,
  themeOptions: DEFAULT_THEME_OPTIONS,
  customCss: "",
};

export async function getStoreSettings(): Promise<StoreSettingDTO> {
  try {
    const row = await prisma.storeSetting.findUnique({
      where: { id: "default" },
    });
    return row ? serializeSetting(row) : DEFAULT_SETTINGS_FALLBACK;
  } catch {
    return DEFAULT_SETTINGS_FALLBACK;
  }
}

export async function getCategoryTree() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { products: { where: { status: "PUBLISHED" } } },
        },
      },
    });
    return serializeCategoryTree(categories);
  } catch {
    return [];
  }
}

export async function getHomePageData() {
  const [
    settings,
    categories,
    slides,
    banners,
    products,
    flashSale,
    posts,
    gallery,
    testimonials,
    brands,
    midBanners,
  ] = await Promise.all([
    getStoreSettings(),
    getCategoryTree(),
    prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.promoBanner.findMany({
      where: { isActive: true, placement: "HERO_SIDE" },
      orderBy: { sortOrder: "asc" },
      take: 2,
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        brand: true,
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
    prisma.flashSale.findFirst({
      where: { isActive: true, endsAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
                brand: true,
                reviews: {
                  where: { isApproved: true },
                  select: { rating: true },
                },
              },
            },
          },
        },
      },
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.galleryPost.findMany({
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.promoBanner.findMany({
      where: { isActive: true, placement: "MID_BANNER" },
      orderBy: { sortOrder: "asc" },
      take: 2,
    }),
  ]);

  return {
    settings,
    categories,
    slides,
    banners,
    products: products.map(serializeProduct),
    flashSale: flashSale
      ? {
          id: flashSale.id,
          title: flashSale.title,
          subtitle: flashSale.subtitle,
          endsAt: flashSale.endsAt.toISOString(),
          items: flashSale.items.map((item) => ({
            id: item.id,
            dealPriceUsd: item.dealPriceUsd,
            totalQuantity: item.totalQuantity,
            soldCount: item.soldCount,
            product: serializeProduct(item.product),
          })),
        }
      : null,
    posts,
    gallery,
    testimonials,
    brands,
    midBanners,
  };
}
