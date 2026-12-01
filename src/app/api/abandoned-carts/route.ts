import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, requireAdmin } from "@/lib/auth";

const syncSchema = z.object({
  email: z.string().email().optional(),
  customerName: z.string().max(100).optional(),
  customerPhone: z.string().max(30).optional(),
  subtotalUsd: z.number().nonnegative(),
  itemCount: z.number().int().nonnegative(),
  items: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().int().min(1),
      unitPriceUsd: z.number().nonnegative(),
      selectedSize: z.string().optional(),
      selectedColor: z.string().optional(),
    })
  ),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const carts = await prisma.abandonedCart.findMany({
    where: { recovered: false, itemCount: { gt: 0 } },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ carts });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  const body = await req.json().catch(() => null);
  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const email = (parsed.data.email || session?.email || "").toLowerCase().trim();
  if (!email) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  if (parsed.data.itemCount === 0 || parsed.data.items.length === 0) {
    await prisma.abandonedCart
      .updateMany({
        where: { sessionEmail: email },
        data: { itemCount: 0, subtotalUsd: 0, itemsJson: "[]" },
      })
      .catch(() => {});
    return NextResponse.json({ ok: true });
  }

  await prisma.abandonedCart.upsert({
    where: { sessionEmail: email },
    create: {
      sessionEmail: email,
      customerName: parsed.data.customerName || session?.name || null,
      customerPhone: parsed.data.customerPhone || null,
      itemsJson: JSON.stringify(parsed.data.items),
      subtotalUsd: parsed.data.subtotalUsd,
      itemCount: parsed.data.itemCount,
      recovered: false,
    },
    update: {
      ...(parsed.data.customerName ? { customerName: parsed.data.customerName } : {}),
      ...(parsed.data.customerPhone ? { customerPhone: parsed.data.customerPhone } : {}),
      itemsJson: JSON.stringify(parsed.data.items),
      subtotalUsd: parsed.data.subtotalUsd,
      itemCount: parsed.data.itemCount,
      recovered: false,
    },
  });

  return NextResponse.json({ ok: true });
}
