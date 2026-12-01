import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import type { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const brand = searchParams.get("brand")?.trim() || "";
  const filter = searchParams.get("filter")?.trim() || "all";
  const sort = searchParams.get("sort")?.trim() || "latest";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const size = searchParams.get("size")?.trim().toUpperCase() || "";
  const color = searchParams.get("color")?.trim() || "";
  const tag = searchParams.get("tag")?.trim().toLowerCase() || "";
  const inStock = searchParams.get("inStock") === "1";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 15)));
  const ids = searchParams.get("ids")?.trim() || "";

  const andConditions: Prisma.ProductWhereInput[] = [];
  const where: Prisma.ProductWhereInput = {
    status: "PUBLISHED",
  };

  if (ids) {
    const idList = ids
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (idList.length > 0) {
      where.id = { in: idList };
    }
  }

  if (q) {
    andConditions.push({
      OR: [
        { name: { contains: q } },
        { shortDescription: { contains: q } },
        { sku: { contains: q } },
      ],
    });
  }

  if (category) {
    where.category = {
      OR: [{ slug: category }, { parent: { slug: category } }],
    };
  }

  if (brand) {
    where.brand = { slug: brand };
  }

  if (filter === "featured") {
    where.isFeatured = true;
  } else if (filter === "trending") {
    where.isTrending = true;
  } else if (filter === "on-sale") {
    where.salePriceUsd = { not: null };
  }

  if (minPrice > 0 || maxPrice > 0) {
    const priceCond: Prisma.FloatFilter = {};
    if (minPrice > 0) priceCond.gte = minPrice;
    if (maxPrice > 0) priceCond.lte = maxPrice;
    andConditions.push({
      OR: [
        { salePriceUsd: priceCond },
        { AND: [{ salePriceUsd: null }, { priceUsd: priceCond }] },
      ],
    });
  }

  if (size) {
    where.sizesJson = { contains: `"${size}"` };
  }

  if (color) {
    where.colorsJson = { contains: color };
  }

  if (tag) {
    where.tagsCsv = { contains: tag };
  }

  if (inStock) {
    where.stock = { gt: 0 };
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price-asc") orderBy = { priceUsd: "asc" };
  else if (sort === "price-desc") orderBy = { priceUsd: "desc" };
  else if (sort === "name-asc") orderBy = { name: "asc" };

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: true,
        brand: true,
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
  ]);

  let items = rows.map(serializeProduct);
  if (sort === "rating") {
    items = items.sort((a, b) => b.reviewAvg - a.reviewAvg);
  }

  return NextResponse.json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}
