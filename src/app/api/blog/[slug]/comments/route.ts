import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const commentSchema = z.object({
  authorName: z.string().min(2).max(80),
  comment: z.string().min(4).max(1000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.isPublished) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter your name and comment (min 4 characters)." },
      { status: 400 }
    );
  }

  const created = await prisma.blogComment.create({
    data: {
      postId: post.id,
      authorName: parsed.data.authorName.trim(),
      comment: parsed.data.comment.trim(),
    },
  });

  return NextResponse.json({ comment: created }, { status: 201 });
}
