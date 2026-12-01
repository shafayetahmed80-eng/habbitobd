import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      createdAt: true,
      _count: { select: { orders: true, addresses: true, reviews: true } },
      orders: {
        where: { orderStatus: { not: "CANCELLED" } },
        select: { totalUsd: true },
      },
    },
  });

  const customers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    avatar: u.avatar,
    createdAt: u.createdAt,
    ordersCount: u._count.orders,
    addressesCount: u._count.addresses,
    reviewsCount: u._count.reviews,
    totalSpentUsd: Number(
      u.orders.reduce((sum, o) => sum + o.totalUsd, 0).toFixed(2)
    ),
  }));

  return NextResponse.json({ customers });
}
