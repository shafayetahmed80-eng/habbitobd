import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, shortDescription: true, primaryImage: true },
  });
  if (!p) return { title: "Product Not Found" };
  return {
    title: p.name,
    description: p.shortDescription,
    openGraph: {
      title: p.name,
      description: p.shortDescription,
      images: [p.primaryImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      brand: true,
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const crossIds = (() => {
    try {
      const arr = JSON.parse(product.crossSaleIds || "[]");
      return Array.isArray(arr)
        ? arr.filter((x): x is string => typeof x === "string" && x !== product.id)
        : [];
    } catch {
      return [];
    }
  })();

  const [related, crossSales] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: product.id },
        categoryId: product.categoryId,
      },
      take: 5,
      include: {
        category: true,
        brand: true,
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
    crossIds.length > 0
      ? prisma.product.findMany({
          where: {
            status: "PUBLISHED",
            id: { in: crossIds },
          },
          take: 4,
          include: {
            category: true,
            brand: true,
            reviews: { where: { isApproved: true }, select: { rating: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const dto = serializeProduct(product);
  const price = dto.salePriceUsd ?? dto.priceUsd;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: dto.name,
    image: dto.primaryImage,
    description: dto.shortDescription,
    sku: dto.sku,
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: Math.round(price),
      availability:
        dto.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(dto.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: dto.reviewAvg,
            reviewCount: dto.reviewCount,
          },
        }
      : {}),
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb
        title={dto.name}
        trail={[
          { label: "Shop", href: "/shop" },
          { label: dto.categoryName, href: `/shop?category=${dto.categorySlug}` },
        ]}
      />
      <ProductDetailClient
        product={dto}
        initialReviews={product.reviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          comment: r.comment,
          ownerReply: r.ownerReply,
          repliedAt: r.repliedAt ? r.repliedAt.toISOString() : null,
          createdAt: r.createdAt.toISOString(),
        }))}
        crossSales={crossSales.map(serializeProduct)}
        related={related.map(serializeProduct)}
      />
    </StorefrontShell>
  );
}
