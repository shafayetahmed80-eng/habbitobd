import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { getCurrentSession } from "@/lib/auth";
import { z } from "zod";

const reviewSchema = z.object({
  authorName: z.string().min(2).max(80),
  authorEmail: z.string().email().optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      brand: true,
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const related = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 5,
    include: {
      category: true,
      brand: true,
      reviews: { where: { isApproved: true }, select: { rating: true } },
    },
  });

  return NextResponse.json({
    product: serializeProduct(product),
    reviews: product.reviews,
    related: related.map(serializeProduct),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review submission", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const session = await getCurrentSession();
  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId: session?.userId ?? null,
      authorName: parsed.data.authorName.trim(),
      authorEmail: parsed.data.authorEmail?.trim() || null,
      rating: parsed.data.rating,
      comment: parsed.data.comment.trim(),
      isApproved: true,
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
