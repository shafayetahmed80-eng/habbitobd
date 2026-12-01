import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://habbitobd.com";

  const [products, categories, posts] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, createdAt: true },
    }),
    prisma.category.findMany({
      select: { slug: true, createdAt: true },
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true },
      select: { slug: true, createdAt: true },
    }),
  ]);

  const staticPaths = [
    "",
    "/shop",
    "/blog",
    "/galleries",
    "/about",
    "/contact",
    "/faqs",
    "/store-locator",
    "/track-order",
    "/coming-soon",
    "/privacy-policy",
    "/terms",
    "/return-policy",
  ];

  return [
    ...staticPaths.map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
    ...categories.map((c) => ({
      url: `${baseUrl}/shop?category=${c.slug}`,
      lastModified: c.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: p.createdAt,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...posts.map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: b.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
