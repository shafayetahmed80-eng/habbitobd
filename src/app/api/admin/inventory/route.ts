import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const invSchema = z.object({
  id: z.string().min(1),
  stock: z.number().int().min(0),
  priceUsd: z.number().positive(),
  salePriceUsd: z.number().positive().nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = invSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inventory update" }, { status: 400 });
  }

  const product = await prisma.product.update({
    where: { id: parsed.data.id },
    data: {
      stock: parsed.data.stock,
      priceUsd: parsed.data.priceUsd,
      salePriceUsd: parsed.data.salePriceUsd ?? null,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorEmail: admin.email,
      action: "UPDATE_INVENTORY",
      entity: "Product",
      entityId: product.id,
      details: `${product.sku}: stock=${product.stock}, price=$${product.priceUsd}`,
    },
  });

  return NextResponse.json({ product });
}
