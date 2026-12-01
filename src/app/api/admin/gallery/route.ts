import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const items = await prisma.galleryPost.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ items });
}

const gallerySchema = z.object({
  imageUrl: z.string().min(1).max(300),
  caption: z.string().min(2).max(200),
  linkUrl: z.string().min(1).max(240).default("/shop"),
  sortOrder: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gallery fields" }, { status: 400 });
  }

  const item = await prisma.galleryPost.create({ data: parsed.data });
  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.galleryPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
