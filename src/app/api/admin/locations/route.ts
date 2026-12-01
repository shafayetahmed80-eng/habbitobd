import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const locations = await prisma.storeLocation.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ locations });
}

const locationSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(4).max(200),
  city: z.string().min(2).max(80),
  phone: z.string().min(4).max(40),
  hours: z.string().min(3).max(80),
  imageUrl: z.string().min(1).default("/images/blog/blog-1.svg"),
  mapQuery: z.string().min(3).max(200),
  sortOrder: z.number().int().default(1),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = locationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid store location data" }, { status: 400 });
  }

  const location = await prisma.storeLocation.create({ data: parsed.data });
  return NextResponse.json({ location }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.storeLocation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
