import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase() || "";
  const contact = searchParams.get("contact")?.trim().toLowerCase() || "";

  if (!orderNumber) {
    return NextResponse.json(
      { error: "Please enter an Order Number." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      history: { orderBy: { createdAt: "desc" } },
      returns: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No order found matching that Order Number." },
      { status: 404 }
    );
  }

  if (contact) {
    const matchesEmail = order.customerEmail.toLowerCase() === contact;
    const matchesPhone = order.customerPhone
      .replace(/\s+/g, "")
      .includes(contact.replace(/\s+/g, ""));
    if (!matchesEmail && !matchesPhone) {
      return NextResponse.json(
        { error: "Email or phone does not match this order." },
        { status: 403 }
      );
    }
  }

  return NextResponse.json({ order });
}
