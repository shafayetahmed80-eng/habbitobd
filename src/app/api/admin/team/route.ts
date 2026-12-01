import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const teamMembers = await prisma.teamMember.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ teamMembers });
}

const teamSchema = z.object({
  name: z.string().min(2).max(80),
  role: z.string().min(2).max(80),
  bio: z.string().min(4).max(300),
  avatarUrl: z.string().min(1).default("/images/blog/blog-3.svg"),
  sortOrder: z.number().int().default(1),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = teamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid team member data" }, { status: 400 });
  }

  const member = await prisma.teamMember.create({ data: parsed.data });
  return NextResponse.json({ member }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.teamMember.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
