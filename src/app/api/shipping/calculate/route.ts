import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const district = (searchParams.get("district") || "Dhaka").trim().toLowerCase();
  const subtotalUsd = Math.max(0, Number(searchParams.get("subtotalUsd") || 0));

  const zones = await prisma.shippingZone.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const matching = zones.filter((z) => {
    if (z.districtsCsv.trim() === "*") return true;
    const list = z.districtsCsv
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return list.includes(district);
  });

  // Prefer specific district rule + Express option over generic wildcard unless no specific match
  const specific = matching.filter((z) => z.districtsCsv.trim() !== "*");
  const wildcards = matching.filter((z) => z.districtsCsv.trim() === "*");
  const options =
    specific.length > 0
      ? [...specific, ...wildcards.filter((w) => w.name.toLowerCase().includes("express"))]
      : wildcards;

  const computed = options.map((z) => ({
    id: z.id,
    name: z.name,
    estimatedDays: z.estimatedDays,
    freeAboveUsd: z.freeAboveUsd,
    originalFeeUsd: z.feeUsd,
    feeUsd: subtotalUsd >= z.freeAboveUsd ? 0 : z.feeUsd,
  }));

  return NextResponse.json({ options: computed });
}
