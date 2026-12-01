import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const validateSchema = z.object({
  code: z.string().min(2).max(40),
  subtotalUsd: z.number().nonnegative(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const subtotalUsd = Math.max(0, Number(searchParams.get("subtotalUsd") || 0));
  if (subtotalUsd <= 0) {
    return NextResponse.json({ autoPromo: null });
  }

  const now = new Date();
  const candidates = await prisma.coupon.findMany({
    where: {
      isActive: true,
      autoApply: true,
      minOrderUsd: { lte: subtotalUsd },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
  });

  let best: { code: string; discountUsd: number } | null = null;
  for (const c of candidates) {
    if (c.usageLimit && c.usedCount >= c.usageLimit) continue;
    const discountUsd =
      c.type === "PERCENT"
        ? Number(((subtotalUsd * c.value) / 100).toFixed(2))
        : Math.min(subtotalUsd, c.value);
    if (!best || discountUsd > best.discountUsd) {
      best = { code: c.code, discountUsd };
    }
  }

  return NextResponse.json({ autoPromo: best });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid coupon code." }, { status: 400 });
  }

  const code = parsed.data.code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code } });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Coupon code is invalid or inactive." }, { status: 404 });
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
  }
  if (parsed.data.subtotalUsd < coupon.minOrderUsd) {
    return NextResponse.json(
      {
        error: `Minimum order of ৳${Math.round(coupon.minOrderUsd).toLocaleString("en-US")} required for ${coupon.code}.`,
      },
      { status: 400 }
    );
  }

  const discountUsd =
    coupon.type === "PERCENT"
      ? Number(((parsed.data.subtotalUsd * coupon.value) / 100).toFixed(2))
      : Math.min(parsed.data.subtotalUsd, coupon.value);

  return NextResponse.json({
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discountUsd,
  });
}
