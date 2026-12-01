import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "File exceeds 4MB limit" }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase() || ".png";
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
  }

  const safeName = `proof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", "proofs");
  await fs.mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDir, safeName), buffer);

  return NextResponse.json({ url: `/uploads/proofs/${safeName}` }, { status: 201 });
}
