import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: "Max avatar size is 2MB" }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase() || ".png";
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
  }

  const safeName = `avatar-${session.userId}-${Date.now()}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "avatars");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, safeName), Buffer.from(await file.arrayBuffer()));

  const avatarUrl = `/uploads/avatars/${safeName}`;
  await prisma.user.update({
    where: { id: session.userId },
    data: { avatar: avatarUrl },
  });

  return NextResponse.json({ url: avatarUrl }, { status: 201 });
}
