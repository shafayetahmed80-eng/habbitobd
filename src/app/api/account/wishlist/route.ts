import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

const wishlistSchema = z.object({
  productIds: z.array(z.string()).max(100).optional(),
  toggleProductId: z.string().min(1).optional(),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ productIds: [] });
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    select: { productId: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    productIds: rows.map((r) => r.productId),
  });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = wishlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid wishlist request" }, { status: 400 });
  }

  const { productIds, toggleProductId } = parsed.data;

  if (toggleProductId) {
    const exists = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.userId,
          productId: toggleProductId,
        },
      },
    });
    if (exists) {
      await prisma.wishlistItem.delete({ where: { id: exists.id } });
    } else {
      await prisma.wishlistItem
        .create({
          data: { userId: session.userId, productId: toggleProductId },
        })
        .catch(() => {});
    }
  } else if (productIds && productIds.length > 0) {
    const validProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    });
    for (const p of validProducts) {
      await prisma.wishlistItem
        .upsert({
          where: {
            userId_productId: { userId: session.userId, productId: p.id },
          },
          create: { userId: session.userId, productId: p.id },
          update: {},
        })
        .catch(() => {});
    }
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    select: { productId: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    productIds: rows.map((r) => r.productId),
  });
}
