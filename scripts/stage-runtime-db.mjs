import fs from "node:fs";
import path from "node:path";

function resolveSourceDbPath() {
  const envUrl = process.env.DATABASE_URL?.trim();
  if (envUrl && !envUrl.startsWith("file:")) {
    return null;
  }
  const raw = envUrl ? envUrl.slice("file:".length).split("?")[0] : "./dev.db";
  if (path.isAbsolute(raw)) {
    return raw;
  }
  if (raw.startsWith("./prisma/") || raw.startsWith("prisma/")) {
    return path.resolve(process.cwd(), raw);
  }
  return path.resolve(process.cwd(), "prisma", raw);
}

const sourceDb = resolveSourceDbPath();
const nextDir = path.resolve(process.cwd(), ".next");
const targetSeed = path.join(nextDir, "habbito-seed.db");

if (!sourceDb) {
  console.log("[stage-runtime-db] Non-SQLite DATABASE_URL detected; skipping seed snapshot.");
  process.exit(0);
}

if (!fs.existsSync(sourceDb)) {
  console.warn(`[stage-runtime-db] Source SQLite DB not found at ${sourceDb}; skipping.`);
  process.exit(0);
}

const size = fs.statSync(sourceDb).size;
if (size < 4096) {
  console.warn(`[stage-runtime-db] Source SQLite DB too small (${size} bytes); skipping.`);
  process.exit(0);
}

if (!fs.existsSync(nextDir)) {
  console.warn(`[stage-runtime-db] .next directory missing at ${nextDir}; skipping.`);
  process.exit(0);
}

fs.copyFileSync(sourceDb, targetSeed);
console.log(`[stage-runtime-db] Staged seeded SQLite DB (${size} bytes) to .next/habbito-seed.db`);
