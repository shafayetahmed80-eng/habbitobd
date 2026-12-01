import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeSetting } from "@/lib/serializers";
import { DEFAULT_THEME_OPTIONS } from "@/lib/types";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const themeOptionsSchema = z
  .object({
    logoUrl: z.string().max(300).optional(),
    logoHeightPx: z.number().min(20).max(120).optional(),
    faviconUrl: z.string().max(300).optional(),
    stickyHeader: z.boolean().optional(),
    bottomMobileMenu: z.boolean().optional(),
    bottomMobileMenuShowLabel: z.boolean().optional(),
    collapsingHomeCategories: z.boolean().optional(),
    headerBgColor: hexColor.optional(),
    headerTextColor: hexColor.optional(),
    headerMenuHoverColor: hexColor.optional(),
    footerBgColor: hexColor.optional(),
    footerTextColor: hexColor.optional(),
    footerMutedColor: hexColor.optional(),
    footerBorderColor: hexColor.optional(),
    footerBottomBgColor: hexColor.optional(),
    breadcrumbBgColor: hexColor.optional(),
    breadcrumbBgImage: z.string().max(300).optional(),
    defaultProductLayout: z.enum(["grid", "list"]).optional(),
    shopSidebarLayout: z.enum(["left", "right"]).optional(),
    productsPerRow: z.union([z.literal(3), z.literal(4), z.literal(5)]).optional(),
    productsPerPage: z.number().int().min(6).max(48).optional(),
    headerCategoriesLimit: z.number().int().min(3).max(20).optional(),
    productGalleryStyle: z.enum(["vertical", "horizontal"]).optional(),
    enableQuickView: z.boolean().optional(),
    enableWishlist: z.boolean().optional(),
    enableCompare: z.boolean().optional(),
    cartFooterNote: z.string().max(240).optional(),
    newsletterSubtitle: z.string().max(80).optional(),
    newsletterTitle: z.string().max(120).optional(),
    newsletterDesc: z.string().max(320).optional(),
    cookieMessage: z.string().max(320).optional(),
    cookieButtonText: z.string().max(60).optional(),
    seoTitle: z.string().max(160).optional(),
    seoDescription: z.string().max(320).optional(),
    seoKeywords: z.string().max(300).optional(),
    seoIndex: z.boolean().optional(),
    preloaderEnabled: z.boolean().optional(),
    homePreset: z
      .enum(["wooden", "fashion", "furniture", "cosmetics", "grocery"])
      .optional(),
    heroMode: z.enum(["hanger-rack", "classic-slider"]).optional(),
    heroStudioTheme: z.enum(["stone-light", "obsidian-dark"]).optional(),
    heroRackTitle: z.string().max(80).optional(),
    announcementsList: z.array(z.string().max(240)).max(10).optional(),
    sslcommerzEnabled: z.boolean().optional(),
    stripeEnabled: z.boolean().optional(),
    bulkDiscountMinQty: z.number().int().min(0).max(20).optional(),
    bulkDiscountPercent: z.number().min(0).max(50).optional(),
  })
  .optional();

const settingsSchema = z.object({
  brandName: z.string().min(1).max(60),
  brandTagline: z.string().min(1).max(120),
  announcementText: z.string().min(1).max(240),
  announcementLinkText: z.string().min(1).max(60),
  announcementLinkUrl: z.string().min(1).max(200),
  primaryColor: hexColor,
  hotline: z.string().min(3).max(40),
  email: z.string().email(),
  address: z.string().min(3).max(200),
  footerAbout: z.string().min(5).max(500),
  copyrightText: z.string().min(3).max(200),
  defaultCurrency: z.enum(["BDT"]).default("BDT"),
  usdToBdtRate: z.number().positive(),
  freeShippingThreshold: z.number().nonnegative(),
  shippingFeeUsd: z.number().nonnegative(),
  taxRatePercent: z.number().min(0).max(50).optional(),
  enableReturns: z.boolean().optional(),
  socialHandle: z.string().min(1).max(60),
  socialLinks: z.record(z.string(), z.string().max(300)).optional(),
  headerStyle: z.enum(["collapsed", "default", "centered-logo"]).optional(),
  footerTheme: z.enum(["light", "dark"]).optional(),
  gaMeasurementId: z.string().max(40).nullable().optional(),
  enableCookieBanner: z.boolean().optional(),
  enableSalePopup: z.boolean().optional(),
  enableNewsletterPopup: z.boolean().optional(),
  themeOptions: themeOptionsSchema,
  customCss: z.string().max(20000).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const s = await prisma.storeSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ settings: s ? serializeSetting(s) : null });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your store settings values.",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { socialLinks, themeOptions, customCss, ...coreFields } = parsed.data;

  const existing = await prisma.storeSetting.findUnique({
    where: { id: "default" },
  });

  const mergedThemeOptions = {
    ...DEFAULT_THEME_OPTIONS,
    ...(existing?.themeOptionsJson
      ? (() => {
          try {
            return JSON.parse(existing.themeOptionsJson);
          } catch {
            return {};
          }
        })()
      : {}),
    ...(themeOptions || {}),
  };

  const sanitizedCss =
    typeof customCss === "string"
      ? customCss.replace(/<\/style/gi, "/* blocked */")
      : existing?.customCss ?? "";

  const cleanSocialLinks = socialLinks
    ? Object.fromEntries(
        Object.entries(socialLinks)
          .map(([k, v]) => [k, v.trim()])
          .filter(([, v]) => v.length > 0)
      )
    : undefined;

  const dbPayload = {
    ...coreFields,
    ...(cleanSocialLinks !== undefined
      ? { socialLinksJson: JSON.stringify(cleanSocialLinks) }
      : {}),
    themeOptionsJson: JSON.stringify(mergedThemeOptions),
    customCss: sanitizedCss,
  };

  const updated = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: dbPayload,
    create: { id: "default", ...dbPayload },
  });

  await prisma.auditLog.create({
    data: {
      actorEmail: admin.email,
      action: "UPDATE_SETTINGS",
      entity: "StoreSetting",
      entityId: "default",
      details: `Updated theme & store settings (${parsed.data.brandName}, header=${parsed.data.headerStyle ?? "collapsed"}, layout=${mergedThemeOptions.defaultProductLayout})`,
    },
  });

  return NextResponse.json({ settings: serializeSetting(updated) });
}
