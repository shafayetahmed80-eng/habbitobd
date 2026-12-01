import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { getCategoryTree } from "@/lib/store-queries";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ShopClient } from "@/components/shop/ShopClient";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [categories, brands, products] = await Promise.all([
    getCategoryTree(),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        category: true,
        brand: true,
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
  ]);

  const total = await prisma.product.count({ where: { status: "PUBLISHED" } });

  return (
    <StorefrontShell>
      <Breadcrumb title="Shop Collection" />
      <Suspense fallback={<div className="velora-container py-16">Loading catalog...</div>}>
        <ShopClient
          categories={categories}
          brands={brands}
          initialProducts={products.map(serializeProduct)}
          initialTotal={total}
        />
      </Suspense>
      <RecentlyViewedStrip />
    </StorefrontShell>
  );
}
