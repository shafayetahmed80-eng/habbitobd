import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/serializers";

const patchSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  sku: z.string().min(2).max(60).optional(),
  shortDescription: z.string().min(4).max(400).optional(),
  description: z.string().min(4).max(4000).optional(),
  priceUsd: z.number().positive().optional(),
  salePriceUsd: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  isHot: z.boolean().optional(),
  badgeText: z.string().max(40).nullable().optional(),
  primaryImage: z.string().min(1).optional(),
  secondaryImage: z.string().nullable().optional(),
  galleryImages: z.array(z.string()).optional(),
  categoryId: z.string().min(1).optional(),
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
  status: z.enum(["PUBLISHED", "DRAFT"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const {
    galleryImages,
    crossSaleIds,
    sizes,
    colors,
    specs,
    variantMatrix,
    addOnOptions,
    ...scalars
  } = parsed.data;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...scalars,
      ...(galleryImages !== undefined
        ? { galleryImages: JSON.stringify(galleryImages) }
        : {}),
      ...(crossSaleIds !== undefined
        ? { crossSaleIds: JSON.stringify(crossSaleIds) }
        : {}),
      ...(sizes !== undefined ? { sizesJson: JSON.stringify(sizes) } : {}),
      ...(colors !== undefined ? { colorsJson: JSON.stringify(colors) } : {}),
      ...(specs !== undefined ? { specsJson: JSON.stringify(specs) } : {}),
      ...(variantMatrix !== undefined
        ? { variantMatrixJson: JSON.stringify(variantMatrix) }
        : {}),
      ...(addOnOptions !== undefined
        ? { addOnOptionsJson: JSON.stringify(addOnOptions) }
        : {}),
    },
    include: {
      category: true,
      brand: true,
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
