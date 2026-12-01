import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const flashSales = await prisma.flashSale.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: { product: true },
      },
    },
  });
  return NextResponse.json({ flashSales });
}

const flashSchema = z.object({
  title: z.string().min(2).max(120),
  subtitle: z.string().max(240).optional(),
  endsAt: z.string().min(4),
  productId: z.string().min(1),
  dealPriceUsd: z.number().positive(),
  totalQuantity: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = flashSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid flash sale payload" }, { status: 400 });
  }

  await prisma.flashSale.updateMany({ data: { isActive: false } });

  const created = await prisma.flashSale.create({
    data: {
      title: parsed.data.title.trim(),
      subtitle: parsed.data.subtitle?.trim() || null,
      endsAt: new Date(parsed.data.endsAt),
      isActive: true,
      items: {
        create: {
          productId: parsed.data.productId,
          dealPriceUsd: parsed.data.dealPriceUsd,
          totalQuantity: parsed.data.totalQuantity,
          soldCount: 0,
        },
      },
    },
    include: { items: { include: { product: true } } },
  });

  return NextResponse.json({ flashSale: created }, { status: 201 });
}
