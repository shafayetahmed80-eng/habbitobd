import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

const brandSchema = z.object({
  name: z.string().min(2).max(80),
  logoUrl: z.string().max(300).nullable().optional(),
  website: z.string().max(240).nullable().optional(),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid brand fields" }, { status: 400 });
  }

  const slug = parsed.data.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const brand = await prisma.brand.create({
    data: {
      name: parsed.data.name.trim(),
      slug: `${slug}-${Date.now().toString().slice(-3)}`.replace(/-\d{3}$/, (m) =>
        m
      ),
      logoUrl: parsed.data.logoUrl?.trim() || null,
      website: parsed.data.website?.trim() || null,
    },
  });

  return NextResponse.json({ brand }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
