import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    totalOrders,
    pendingOrders,
    totalProducts,
    lowStockProducts,
    totalCustomers,
    unreadMessages,
    openReturns,
    revenueAgg,
    recentOrders,
    allOrdersForStats,
    topItems,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { orderStatus: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } },
    }),
    prisma.product.count(),
    prisma.product.count({ where: { stock: { lte: 15 } } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.orderReturn.count({ where: { status: { in: ["PENDING", "APPROVED"] } } }),
    prisma.order.aggregate({
      where: { orderStatus: { not: "CANCELLED" } },
      _sum: { totalUsd: true },
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.order.findMany({
      select: { paymentMethod: true, orderStatus: true, totalUsd: true },
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, totalPriceUsd: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const byPayment: Record<string, { count: number; totalUsd: number }> = {};
  const byStatus: Record<string, number> = {};
  for (const o of allOrdersForStats) {
    byStatus[o.orderStatus] = (byStatus[o.orderStatus] || 0) + 1;
    if (!byPayment[o.paymentMethod]) {
      byPayment[o.paymentMethod] = { count: 0, totalUsd: 0 };
    }
    byPayment[o.paymentMethod].count += 1;
    if (o.orderStatus !== "CANCELLED") {
      byPayment[o.paymentMethod].totalUsd += o.totalUsd;
    }
  }

  return NextResponse.json({
    kpis: {
      revenueUsd: Number((revenueAgg._sum.totalUsd ?? 0).toFixed(2)),
      totalOrders,
      pendingOrders,
      totalProducts,
      lowStockProducts,
      totalCustomers,
      unreadMessages,
      openReturns,
    },
    reports: {
      byPayment,
      byStatus,
      topProducts: topItems.map((t) => ({
        name: t.productName,
        qty: t._sum.quantity ?? 0,
        revenueUsd: Number((t._sum.totalPriceUsd ?? 0).toFixed(2)),
      })),
    },
    recentOrders,
  });
}
