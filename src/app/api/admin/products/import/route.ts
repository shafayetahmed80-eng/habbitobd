import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function splitCsvLine(line: string): string[] {
  const res: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      res.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  res.push(cur.trim());
  return res;
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const csvText = typeof body?.csv === "string" ? body.csv : "";
  if (!csvText.trim()) {
    return NextResponse.json({ error: "Missing CSV content" }, { status: 400 });
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((l: string) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return NextResponse.json(
      { error: "CSV must include header row and at least 1 product row." },
      { status: 400 }
    );
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const defaultCategory = await prisma.category.findFirst();
  if (!defaultCategory) {
    return NextResponse.json({ error: "No category exists" }, { status: 400 });
  }

  let created = 0;
  let updated = 0;

  for (let i = 1; i < Math.min(lines.length, 101); i++) {
    const cols = splitCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] || "";
    });

    const sku = (row.sku || "").toUpperCase();
    const name = row.name || "";
    const priceUsd = Number(row.pricebdt || row.priceusd || row.price || 0);
    const salePriceUsd = (row.salepricebdt || row.salepriceusd) ? Number(row.salepricebdt || row.salepriceusd) : null;
    const stock = Math.max(0, Math.floor(Number(row.stock ?? 20)));
    if (!sku || !name || !Number.isFinite(priceUsd) || priceUsd <= 0) continue;

    const existing = await prisma.product.findUnique({ where: { sku } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { name, priceUsd, salePriceUsd, stock },
      });
      updated++;
    } else {
      const cat = row.categoryslug
        ? (await prisma.category.findUnique({ where: { slug: row.categoryslug } })) ||
          defaultCategory
        : defaultCategory;
      await prisma.product.create({
        data: {
          name,
          slug: `${slugify(name)}-${Date.now().toString().slice(-4)}`,
          sku,
          shortDescription: row.shortdescription || `${name} crafted by Habbito.`,
          description: row.description || `${name} crafted by Habbito.`,
          priceUsd,
          salePriceUsd,
          stock,
          primaryImage: row.image || "/images/habbito/products/habitto-acid-wash-1.png",
          galleryImages: JSON.stringify([
            row.image || "/images/habbito/products/habitto-acid-wash-1.png",
          ]),
          categoryId: cat.id,
        },
      });
      created++;
    }
  }

  await prisma.auditLog.create({
    data: {
      actorEmail: admin.email,
      action: "IMPORT_PRODUCTS_CSV",
      entity: "Product",
      details: `Created ${created}, updated ${updated} via CSV`,
    },
  });

  return NextResponse.json({ ok: true, created, updated });
}
