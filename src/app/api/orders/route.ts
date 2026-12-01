import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { getStoreSettings } from "@/lib/store-queries";
import { dispatchTransactionalNotification } from "@/lib/notifications";

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(6).max(30),
  shippingAddress: z.string().min(5).max(300),
  shippingCity: z.string().min(2).max(80),
  shippingDistrict: z.string().min(2).max(80),
  shippingPostal: z.string().max(20).optional(),
  shippingZoneId: z.string().optional(),
  notes: z.string().max(500).optional(),
  currency: z.enum(["BDT"]).default("BDT"),
  paymentMethod: z.enum(["COD", "BKASH", "NAGAD", "CARD"]).default("COD"),
  paymentTxId: z.string().max(80).optional(),
  paymentProofUrl: z.string().max(250).optional(),
  couponCode: z.string().max(40).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        selectedColor: z.string().max(50).optional(),
        selectedSize: z.string().max(50).optional(),
        selectedAddOns: z.array(z.string().max(80)).max(10).optional(),
        customNote: z.string().max(200).optional(),
      })
    )
    .min(1),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { items: true, history: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please complete all required checkout fields.",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const session = await getCurrentSession();
  const settings = await getStoreSettings();

  const productIds = [...new Set(data.items.map((i) => i.productId))];
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds }, status: "PUBLISHED" },
  });

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  let subtotalUsd = 0;
  const itemNotes: string[] = [];
  const lineItems: {
    productId: string;
    productName: string;
    productImage: string;
    selectedColor: string | null;
    selectedSize: string | null;
    selectedAddOns: string | null;
    quantity: number;
    unitPriceUsd: number;
    totalPriceUsd: number;
  }[] = [];

  for (const item of data.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: "One or more items in your cart are no longer available." },
        { status: 400 }
      );
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        { error: `Only ${product.stock} left in stock for ${product.name}.` },
        { status: 400 }
      );
    }
    let parsedVariants: { color: string; size: string; stock: number; imageUrl?: string }[] = [];
    try {
      parsedVariants = JSON.parse(product.variantMatrixJson || "[]");
    } catch {
      parsedVariants = [];
    }
    const matchedVariant =
      parsedVariants.length > 0 && item.selectedColor && item.selectedSize
        ? parsedVariants.find(
            (v) =>
              v.color.toLowerCase() === item.selectedColor!.toLowerCase() &&
              v.size.toLowerCase() === item.selectedSize!.toLowerCase()
          )
        : undefined;

    if (matchedVariant && matchedVariant.stock < item.quantity) {
      return NextResponse.json(
        {
          error: `Only ${matchedVariant.stock} left in ${matchedVariant.color} · ${matchedVariant.size} for ${product.name}.`,
        },
        { status: 400 }
      );
    }

    let parsedAddOns: { label: string; extraUsd: number }[] = [];
    try {
      parsedAddOns = JSON.parse(product.addOnOptionsJson || "[]");
    } catch {
      parsedAddOns = [];
    }
    const chosenAddOns: string[] = [];
    let addOnExtraUsd = 0;
    for (const label of item.selectedAddOns ?? []) {
      const matched = parsedAddOns.find((o) => o.label === label);
      if (matched) {
        chosenAddOns.push(matched.label);
        addOnExtraUsd += Number(matched.extraUsd) || 0;
      }
    }
    if (item.customNote?.trim()) {
      itemNotes.push(`${product.name}: ${item.customNote.trim()}`);
    }

    const basePrice = product.salePriceUsd ?? product.priceUsd;
    const unitPriceUsd = Number((basePrice + addOnExtraUsd).toFixed(2));
    const totalPriceUsd = Number((unitPriceUsd * item.quantity).toFixed(2));
    subtotalUsd += totalPriceUsd;

    lineItems.push({
      productId: product.id,
      productName: product.name,
      productImage: product.primaryImage,
      selectedColor: item.selectedColor || null,
      selectedSize: item.selectedSize || null,
      selectedAddOns:
        chosenAddOns.length > 0 ? JSON.stringify(chosenAddOns) : null,
      quantity: item.quantity,
      unitPriceUsd,
      totalPriceUsd,
    });
  }

  subtotalUsd = Number(subtotalUsd.toFixed(2));

  let discountUsd = 0;
  let appliedCouponCode: string | null = null;
  if (data.couponCode?.trim()) {
    const code = data.couponCode.trim().toUpperCase();
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (
      coupon &&
      coupon.isActive &&
      (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
      (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
      subtotalUsd >= coupon.minOrderUsd
    ) {
      discountUsd =
        coupon.type === "PERCENT"
          ? Number(((subtotalUsd * coupon.value) / 100).toFixed(2))
          : Math.min(subtotalUsd, coupon.value);
      appliedCouponCode = coupon.code;
    }
  } else {
    const now = new Date();
    const autoCandidates = await prisma.coupon.findMany({
      where: {
        isActive: true,
        autoApply: true,
        minOrderUsd: { lte: subtotalUsd },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    });
    for (const coupon of autoCandidates) {
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) continue;
      const d =
        coupon.type === "PERCENT"
          ? Number(((subtotalUsd * coupon.value) / 100).toFixed(2))
          : Math.min(subtotalUsd, coupon.value);
      if (d > discountUsd) {
        discountUsd = d;
        appliedCouponCode = coupon.code;
      }
    }
  }

  const totalItemQty = lineItems.reduce((sum, li) => sum + li.quantity, 0);
  const bulkMinQty = settings.themeOptions.bulkDiscountMinQty || 0;
  const bulkPct = settings.themeOptions.bulkDiscountPercent || 0;
  if (bulkMinQty > 0 && bulkPct > 0 && totalItemQty >= bulkMinQty) {
    const bulkSaving = Number(
      (((subtotalUsd - discountUsd) * bulkPct) / 100).toFixed(2)
    );
    if (bulkSaving > 0) {
      discountUsd = Number(Math.min(subtotalUsd, discountUsd + bulkSaving).toFixed(2));
    }
  }

  const netSubtotal = Math.max(0, subtotalUsd - discountUsd);
  const taxUsd = Number(
    ((netSubtotal * (settings.taxRatePercent || 0)) / 100).toFixed(2)
  );

  // Compute Shipping Zone
  let shippingUsd =
    netSubtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFeeUsd;
  let shippingMethod = "Standard Delivery";

  if (data.shippingZoneId) {
    const zone = await prisma.shippingZone.findUnique({
      where: { id: data.shippingZoneId },
    });
    if (zone && zone.isActive) {
      shippingMethod = zone.name;
      shippingUsd = netSubtotal >= zone.freeAboveUsd ? 0 : zone.feeUsd;
    }
  } else {
    const districtLower = data.shippingDistrict.trim().toLowerCase();
    const zones = await prisma.shippingZone.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    const specific = zones.find((z) =>
      z.districtsCsv
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .includes(districtLower)
    );
    const chosen = specific || zones.find((z) => z.districtsCsv.trim() === "*");
    if (chosen) {
      shippingMethod = chosen.name;
      shippingUsd = netSubtotal >= chosen.freeAboveUsd ? 0 : chosen.feeUsd;
    }
  }

  const totalUsd = Number(
    Math.max(0, netSubtotal + taxUsd + shippingUsd).toFixed(2)
  );

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `HBT-${new Date().getFullYear()}-${randomSuffix}`;

  const isDigital = data.paymentMethod !== "COD";
  const paymentStatus =
    data.paymentMethod === "CARD" || (isDigital && data.paymentTxId?.trim())
      ? "PAID"
      : "PENDING";

  const order = await prisma.$transaction(async (tx) => {
    for (const li of lineItems) {
      const p = productMap.get(li.productId);
      let nextMatrixJson: string | undefined;
      if (p?.variantMatrixJson && li.selectedColor && li.selectedSize) {
        try {
          const arr = JSON.parse(p.variantMatrixJson) as {
            color: string;
            size: string;
            stock: number;
            imageUrl?: string;
          }[];
          let changed = false;
          const updatedArr = arr.map((v) => {
            if (
              v.color.toLowerCase() === li.selectedColor!.toLowerCase() &&
              v.size.toLowerCase() === li.selectedSize!.toLowerCase()
            ) {
              changed = true;
              return { ...v, stock: Math.max(0, v.stock - li.quantity) };
            }
            return v;
          });
          if (changed) nextMatrixJson = JSON.stringify(updatedArr);
        } catch {
          nextMatrixJson = undefined;
        }
      }
      await tx.product.update({
        where: { id: li.productId },
        data: {
          stock: { decrement: li.quantity },
          ...(nextMatrixJson !== undefined ? { variantMatrixJson: nextMatrixJson } : {}),
        },
      });
    }

    if (appliedCouponCode) {
      await tx.coupon.update({
        where: { code: appliedCouponCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    await tx.abandonedCart
      .updateMany({
        where: { sessionEmail: data.customerEmail.trim().toLowerCase() },
        data: { recovered: true },
      })
      .catch(() => {});

    return tx.order.create({
      data: {
        orderNumber,
        userId: session?.userId ?? null,
        customerName: data.customerName.trim(),
        customerEmail: data.customerEmail.trim().toLowerCase(),
        customerPhone: data.customerPhone.trim(),
        shippingAddress: data.shippingAddress.trim(),
        shippingCity: data.shippingCity.trim(),
        shippingDistrict: data.shippingDistrict.trim(),
        shippingPostal: data.shippingPostal?.trim() || null,
        notes:
          [data.notes?.trim(), ...itemNotes].filter(Boolean).join(" | ") || null,
        currency: data.currency,
        exchangeRate: settings.usdToBdtRate,
        subtotalUsd,
        discountUsd,
        taxUsd,
        shippingUsd,
        totalUsd,
        shippingMethod,
        couponCode: appliedCouponCode,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        paymentTxId: data.paymentTxId?.trim() || null,
        paymentProofUrl: data.paymentProofUrl?.trim() || null,
        orderStatus: "CONFIRMED",
        trackingNote: `Confirmed via ${shippingMethod}`,
        items: { create: lineItems },
        history: {
          create: {
            action: "ORDER_PLACED",
            description: `Order confirmed (${data.paymentMethod}${
              data.paymentTxId ? ` · TxID: ${data.paymentTxId}` : ""
            })`,
            createdBy: data.customerEmail.trim().toLowerCase(),
          },
        },
      },
      include: { items: true, history: true },
    });
  });

  await dispatchTransactionalNotification({
    type: "ORDER_CONFIRMATION",
    recipientEmail: order.customerEmail,
    subject: `Order Confirmed #${order.orderNumber} — Habbito BD`,
    summary: `Total ৳${Math.round(order.totalUsd).toLocaleString("en-US")} via ${order.paymentMethod} (${order.shippingCity})`,
    entityId: order.orderNumber,
  });

  return NextResponse.json({ order }, { status: 201 });
}
