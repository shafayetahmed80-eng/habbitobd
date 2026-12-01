import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      history: { orderBy: { createdAt: "desc" } },
    },
  });
  return NextResponse.json({ orders });
}

const patchOrderSchema = z.object({
  id: z.string().min(1),
  orderStatus: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED"]).optional(),
  trackingNote: z.string().max(300).optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  const { id, ...updates } = parsed.data;
  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id },
      data: updates,
      include: { items: true, history: { orderBy: { createdAt: "desc" } } },
    });

    const parts: string[] = [];
    if (updates.orderStatus) parts.push(`Status → ${updates.orderStatus}`);
    if (updates.paymentStatus) parts.push(`Payment → ${updates.paymentStatus}`);
    if (updates.trackingNote) parts.push(`Note: ${updates.trackingNote}`);

    await tx.orderHistory.create({
      data: {
        orderId: updated.id,
        action: updates.orderStatus ? `ORDER_${updates.orderStatus}` : "ORDER_UPDATED",
        description: parts.join(" · ") || "Order details updated",
        createdBy: admin.email,
      },
    });

    await tx.auditLog.create({
      data: {
        actorEmail: admin.email,
        action: "UPDATE_ORDER",
        entity: "Order",
        entityId: updated.id,
        details: `${updated.orderNumber}: ${parts.join(", ")}`,
      },
    });

    return updated;
  });

  return NextResponse.json({ order });
}
