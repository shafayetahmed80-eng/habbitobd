import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

const proofSchema = z.object({
  orderNumber: z.string().min(4).max(40),
  customerEmail: z.string().email().optional(),
  paymentTxId: z.string().min(3).max(80).optional(),
  paymentProofUrl: z.string().min(5).max(300).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = proofSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid Transaction ID or payment screenshot." },
      { status: 400 }
    );
  }

  const { orderNumber, customerEmail, paymentTxId, paymentProofUrl } = parsed.data;
  if (!paymentTxId?.trim() && !paymentProofUrl?.trim()) {
    return NextResponse.json(
      { error: "Enter a Transaction ID or upload a screenshot." },
      { status: 400 }
    );
  }

  const session = await getCurrentSession();
  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const ownsBySession =
    session && (session.role === "ADMIN" || order.userId === session.userId || session.email === order.customerEmail);
  const ownsByEmail =
    customerEmail &&
    order.customerEmail.toLowerCase() === customerEmail.trim().toLowerCase();

  if (!ownsBySession && !ownsByEmail) {
    return NextResponse.json(
      { error: "Order email verification failed." },
      { status: 403 }
    );
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      ...(paymentTxId?.trim() ? { paymentTxId: paymentTxId.trim().toUpperCase() } : {}),
      ...(paymentProofUrl?.trim() ? { paymentProofUrl: paymentProofUrl.trim() } : {}),
      history: {
        create: {
          action: "PAYMENT_PROOF_SUBMITTED",
          description: `Customer updated payment reference${
            paymentTxId?.trim() ? ` (TxID: ${paymentTxId.trim().toUpperCase()})` : ""
          }`,
          createdBy: order.customerEmail,
        },
      },
    },
  });

  return NextResponse.json({
    ok: true,
    paymentTxId: updated.paymentTxId,
    paymentProofUrl: updated.paymentProofUrl,
  });
}
