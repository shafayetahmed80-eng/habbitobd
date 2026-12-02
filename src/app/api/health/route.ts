import { NextResponse } from "next/server";
import { getPrismaDiagnostics, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [productCount, categoryCount] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
    ]);
    return NextResponse.json({
      ok: true,
      productCount,
      categoryCount,
      db: getPrismaDiagnostics(),
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    return NextResponse.json(
      {
        ok: false,
        error: error.message,
        name: error.name,
        db: getPrismaDiagnostics(),
      },
      { status: 500 }
    );
  }
}
