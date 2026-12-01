import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "orders";

  if (type === "products") {
    const products = await prisma.product.findMany({
      include: { category: true, brand: true },
      orderBy: { createdAt: "desc" },
    });
    const rows = [
      ["SKU", "Name", "Category", "Brand", "Price_BDT", "Sale_BDT", "Stock", "Status"],
      ...products.map((p) => [
        p.sku,
        p.name,
        p.category.name,
        p.brand?.name || "",
        p.priceUsd,
        p.salePriceUsd ?? "",
        p.stock,
        p.status,
      ]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="habbito-products-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  }

  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  const rows = [
    [
      "OrderNumber",
      "Date",
      "Customer",
      "Phone",
      "Email",
      "District",
      "PaymentMethod",
      "PaymentStatus",
      "TxId",
      "OrderStatus",
      "Currency",
      "Total_BDT",
      "Items",
    ],
    ...orders.map((o) => [
      o.orderNumber,
      o.createdAt.toISOString(),
      o.customerName,
      o.customerPhone,
      o.customerEmail,
      o.shippingDistrict,
      o.paymentMethod,
      o.paymentStatus,
      o.paymentTxId || "",
      o.orderStatus,
      o.currency,
      o.totalUsd,
      o.items.map((i) => `${i.productName} x${i.quantity}`).join("; "),
    ]),
  ];
  const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="habbito-orders-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
