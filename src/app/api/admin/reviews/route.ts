import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true } },
    },
  });
  return NextResponse.json({ reviews });
}

const patchReviewSchema = z.object({
  id: z.string().min(1),
  isApproved: z.boolean().optional(),
  ownerReply: z.string().max(800).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review update" }, { status: 400 });
  }

  const data: {
    isApproved?: boolean;
    ownerReply?: string | null;
    repliedAt?: Date | null;
  } = {};

  if (typeof parsed.data.isApproved === "boolean") {
    data.isApproved = parsed.data.isApproved;
  }
  if (parsed.data.ownerReply !== undefined) {
    data.ownerReply = parsed.data.ownerReply?.trim() || null;
    data.repliedAt = data.ownerReply ? new Date() : null;
  }

  const review = await prisma.review.update({
    where: { id: parsed.data.id },
    data,
    include: { product: { select: { name: true, slug: true } } },
  });

  return NextResponse.json({ review });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.review.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
