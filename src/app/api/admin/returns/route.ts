import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const returns = await prisma.orderReturn.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      order: {
        select: {
          orderNumber: true,
          currency: true,
          exchangeRate: true,
          totalUsd: true,
        },
      },
    },
  });
  return NextResponse.json({ returns });
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "APPROVED", "COMPLETED", "REJECTED"]),
  adminNote: z.string().max(400).optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid return update" }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const ret = await tx.orderReturn.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        adminNote: parsed.data.adminNote ?? undefined,
      },
    });

    await tx.orderHistory.create({
      data: {
        orderId: ret.orderId,
        action: `RETURN_${parsed.data.status}`,
        description: `Return ${ret.returnNumber} marked ${parsed.data.status}${
          parsed.data.adminNote ? ` — ${parsed.data.adminNote}` : ""
        }`,
        createdBy: admin.email,
      },
    });

    await tx.auditLog.create({
      data: {
        actorEmail: admin.email,
        action: `RETURN_${parsed.data.status}`,
        entity: "OrderReturn",
        entityId: ret.id,
        details: `Updated ${ret.returnNumber} to ${parsed.data.status}`,
      },
    });

    return ret;
  });

  return NextResponse.json({ returnRequest: updated });
}
