import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/serializers";

const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(180).optional(),
  sku: z.string().min(2).max(60),
  shortDescription: z.string().min(4).max(400),
  description: z.string().min(4).max(4000),
  priceUsd: z.number().positive(),
  salePriceUsd: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isHot: z.boolean().default(false),
  badgeText: z.string().max(40).nullable().optional(),
  primaryImage: z.string().min(1),
  secondaryImage: z.string().nullable().optional(),
  galleryImages: z.array(z.string()).optional(),
  categoryId: z.string().min(1),
  brandId: z.string().nullable().optional(),
  collectionTag: z.string().max(60).optional(),
  tagsCsv: z.string().max(300).optional(),
  videoUrl: z.string().max(300).nullable().optional(),
  crossSaleIds: z.array(z.string()).optional(),
  sizes: z.array(z.string()).optional(),
  colors: z.array(z.object({ name: z.string(), hex: z.string() })).optional(),
  specs: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  variantMatrix: z
    .array(
      z.object({
        color: z.string(),
        size: z.string(),
        stock: z.number().int().min(0),
        imageUrl: z.string().optional(),
      })
    )
    .optional(),
  addOnOptions: z
    .array(z.object({ label: z.string(), extraUsd: z.number().nonnegative() }))
    .optional(),
  isDigital: z.boolean().optional(),
  digitalFileUrl: z.string().max(300).nullable().optional(),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
});

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      brand: true,
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({ products: products.map(serializeProduct) });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product fields", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const baseSlug = d.slug ? slugify(d.slug) : slugify(d.name);
  const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
  const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const gallery =
    d.galleryImages && d.galleryImages.length > 0
      ? d.galleryImages
      : ([d.primaryImage, d.secondaryImage].filter(Boolean) as string[]);

  const created = await prisma.product.create({
    data: {
      name: d.name.trim(),
      slug: finalSlug,
      sku: d.sku.trim().toUpperCase(),
      shortDescription: d.shortDescription.trim(),
      description: d.description.trim(),
      priceUsd: d.priceUsd,
      salePriceUsd: d.salePriceUsd ?? null,
      stock: d.stock,
      isFeatured: d.isFeatured,
      isTrending: d.isTrending,
      isHot: d.isHot,
      badgeText: d.badgeText || null,
      primaryImage: d.primaryImage,
      secondaryImage: d.secondaryImage || null,
      galleryImages: JSON.stringify(gallery),
      colorsJson: JSON.stringify(d.colors ?? []),
      sizesJson: JSON.stringify(d.sizes ?? []),
      specsJson: JSON.stringify(d.specs ?? []),
      variantMatrixJson: JSON.stringify(d.variantMatrix ?? []),
      collectionTag: d.collectionTag?.trim() || "Standard",
      crossSaleIds: JSON.stringify(d.crossSaleIds ?? []),
      tagsCsv: d.tagsCsv?.trim() || "",
      videoUrl: d.videoUrl?.trim() || null,
      addOnOptionsJson: JSON.stringify(d.addOnOptions ?? []),
      isDigital: Boolean(d.isDigital),
      digitalFileUrl: d.digitalFileUrl?.trim() || null,
      categoryId: d.categoryId,
      brandId: d.brandId || null,
      status: d.status,
    },
    include: {
      category: true,
      brand: true,
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
}
