import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const addresses = await prisma.address.findMany({
    where: { userId: session.userId },
    orderBy: { isDefault: "desc" },
  });
  return NextResponse.json({ addresses });
}

const addressSchema = z.object({
  label: z.string().min(1).max(40).default("Home"),
  fullName: z.string().min(2).max(100),
  phone: z.string().min(6).max(30),
  street: z.string().min(4).max(300),
  city: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  postalCode: z.string().max(20).optional(),
  isDefault: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid address fields" }, { status: 400 });
  }

  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.userId },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      ...parsed.data,
      userId: session.userId,
      postalCode: parsed.data.postalCode || null,
    },
  });

  return NextResponse.json({ address }, { status: 201 });
}

const patchAddressSchema = addressSchema.partial().extend({
  id: z.string().min(1),
});

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = patchAddressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid address update" }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const existing = await prisma.address.findFirst({
    where: { id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  if (rest.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.userId },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.update({
    where: { id },
    data: {
      ...rest,
      postalCode:
        rest.postalCode === undefined ? existing.postalCode : rest.postalCode || null,
    },
  });

  return NextResponse.json({ address });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.address.deleteMany({
    where: { id, userId: session.userId },
  });
  return NextResponse.json({ ok: true });
}
