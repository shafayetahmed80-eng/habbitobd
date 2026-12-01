import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reviews = await prisma.review.findMany({
    where: {
      OR: [
        { userId: session.userId },
        { authorEmail: session.email.toLowerCase() },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: { name: true, slug: true, primaryImage: true },
      },
    },
  });

  return NextResponse.json({ reviews });
}
