import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ posts });
}

const blogSchema = z.object({
  title: z.string().min(3).max(200),
  category: z.string().min(2).max(60),
  excerpt: z.string().min(5).max(400),
  content: z.string().min(10).max(15000),
  coverImage: z.string().min(1).default("/images/blog/blog-1.svg"),
  authorName: z.string().min(2).max(80).default("Habbito Editorial"),
  isPublished: z.boolean().default(true),
});

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = blogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid blog post payload" }, { status: 400 });
  }

  const base = slugify(parsed.data.title) || "post";
  const existing = await prisma.blogPost.findUnique({ where: { slug: base } });
  const slug = existing ? `${base}-${Date.now().toString().slice(-4)}` : base;

  const post = await prisma.blogPost.create({
    data: { ...parsed.data, slug },
  });
  return NextResponse.json({ post }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Missing post id" }, { status: 400 });
  }
  const { id, ...rest } = body;
  const parsed = blogSchema.partial().safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const post = await prisma.blogPost.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json({ post });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
