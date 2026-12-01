import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const returns = await prisma.orderReturn.findMany({
    where: { customerEmail: session.email.toLowerCase() },
    orderBy: { createdAt: "desc" },
    include: { order: { select: { orderNumber: true, currency: true, exchangeRate: true } } },
  });

  return NextResponse.json({ returns });
}

const returnSchema = z.object({
  orderNumber: z.string().min(3),
  customerEmail: z.string().email().optional(),
  reason: z.string().min(3).max(120),
  notes: z.string().max(600).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  const body = await req.json().catch(() => null);
  const parsed = returnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid return request" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: parsed.data.orderNumber.trim().toUpperCase() },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const emailToCheck = (session?.email || parsed.data.customerEmail || "").toLowerCase();
  if (!emailToCheck || order.customerEmail.toLowerCase() !== emailToCheck) {
    return NextResponse.json(
      { error: "Email does not match order record." },
      { status: 403 }
    );
  }

  if (order.orderStatus !== "DELIVERED") {
    return NextResponse.json(
      { error: "Returns can only be requested for delivered orders." },
      { status: 400 }
    );
  }

  const existing = await prisma.orderReturn.findFirst({
    where: { orderId: order.id, status: { in: ["PENDING", "APPROVED"] } },
  });
  if (existing) {
    return NextResponse.json(
      { error: `Return ${existing.returnNumber} is already open for this order.` },
      { status: 409 }
    );
  }

  const returnNumber = `RET-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const created = await prisma.$transaction(async (tx) => {
    const ret = await tx.orderReturn.create({
      data: {
        returnNumber,
        orderId: order.id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        reason: parsed.data.reason.trim(),
        notes: parsed.data.notes?.trim() || null,
        itemsJson: JSON.stringify(
          order.items.map((i) => ({
            productName: i.productName,
            quantity: i.quantity,
            totalPriceUsd: i.totalPriceUsd,
          }))
        ),
        refundUsd: order.totalUsd,
        status: "PENDING",
      },
    });

    await tx.orderHistory.create({
      data: {
        orderId: order.id,
        action: "RETURN_REQUESTED",
        description: `Return ${returnNumber} submitted (${parsed.data.reason})`,
        createdBy: order.customerEmail,
      },
    });

    return ret;
  });

  return NextResponse.json({ returnRequest: created }, { status: 201 });
}
