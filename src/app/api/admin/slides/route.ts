import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const slides = await prisma.heroSlide.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ slides });
}

const slideSchema = z.object({
  subtitle: z.string().min(1).max(80),
  title: z.string().min(2).max(160),
  highlightWord: z.string().max(60).default(""),
  ctaText: z.string().min(1).max(60).default("Shop Now"),
  ctaUrl: z.string().min(1).max(200).default("/shop"),
  imageUrl: z.string().min(1),
  sortOrder: z.number().int().default(1),
  isActive: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = slideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid slide payload" }, { status: 400 });
  }

  const slide = await prisma.heroSlide.create({ data: parsed.data });
  return NextResponse.json({ slide }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Missing slide id" }, { status: 400 });
  }
  const { id, ...rest } = body;
  const parsed = slideSchema.partial().safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const slide = await prisma.heroSlide.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json({ slide });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.heroSlide.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
