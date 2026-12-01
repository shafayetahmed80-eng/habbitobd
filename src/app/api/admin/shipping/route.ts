import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const zones = await prisma.shippingZone.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ zones });
}

const zoneSchema = z.object({
  name: z.string().min(2).max(100),
  districtsCsv: z.string().min(1).max(600),
  feeUsd: z.number().nonnegative(),
  freeAboveUsd: z.number().nonnegative(),
  estimatedDays: z.string().min(2).max(80),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(1),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = zoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shipping zone" }, { status: 400 });
  }

  const zone = await prisma.shippingZone.create({ data: parsed.data });
  return NextResponse.json({ zone }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Missing zone id" }, { status: 400 });
  }
  const { id, ...rest } = body;
  const parsed = zoneSchema.partial().safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const zone = await prisma.shippingZone.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json({ zone });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.shippingZone.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
