import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const banners = await prisma.promoBanner.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ banners });
}

const bannerSchema = z.object({
  tag: z.string().min(1).max(40),
  title: z.string().min(2).max(160),
  ctaUrl: z.string().min(1).max(200).default("/shop"),
  imageUrl: z.string().min(1),
  placement: z.enum(["HERO_SIDE", "MID_BANNER"]).default("HERO_SIDE"),
  sortOrder: z.number().int().default(1),
  isActive: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid banner payload" }, { status: 400 });
  }

  const banner = await prisma.promoBanner.create({ data: parsed.data });
  return NextResponse.json({ banner }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Missing banner id" }, { status: 400 });
  }
  const { id, ...rest } = body;
  const parsed = bannerSchema.partial().safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const banner = await prisma.promoBanner.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json({ banner });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.promoBanner.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
