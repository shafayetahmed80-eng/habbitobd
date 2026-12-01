import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  if (searchParams.get("export") === "backup") {
    const [
      settings,
      categories,
      brands,
      products,
      orders,
      coupons,
      posts,
      testimonials,
      teamMembers,
      storeLocations,
    ] = await Promise.all([
      prisma.storeSetting.findMany(),
      prisma.category.findMany(),
      prisma.brand.findMany(),
      prisma.product.findMany(),
      prisma.order.findMany({ include: { items: true } }),
      prisma.coupon.findMany(),
      prisma.blogPost.findMany(),
      prisma.testimonial.findMany(),
      prisma.teamMember.findMany(),
      prisma.storeLocation.findMany(),
    ]);

    await prisma.auditLog.create({
      data: {
        actorEmail: admin.email,
        action: "EXPORT_BACKUP",
        entity: "System",
        details: "Exported full store JSON snapshot backup",
      },
    });

    const snapshot = {
      exportedAt: new Date().toISOString(),
      settings,
      categories,
      brands,
      products,
      orders,
      coupons,
      posts,
      testimonials,
      teamMembers,
      storeLocations,
    };

    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="velora-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ logs });
}
