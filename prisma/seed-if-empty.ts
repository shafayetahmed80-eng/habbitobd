import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./dev.db";
}

const prisma = new PrismaClient();

async function checkAndSeed() {
  try {
    const productCount = await prisma.product.count();
    const userCount = await prisma.user.count();
    if (productCount === 0 || userCount === 0) {
      console.log("[seed-if-empty] Empty database detected — running initial seed...");
      await prisma.$disconnect();
      execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
    } else {
      console.log(
        `[seed-if-empty] Database already contains ${productCount} products & ${userCount} users — skipping seed.`
      );
    }
  } catch (err) {
    console.warn("[seed-if-empty] Skipped auto-seed check:", (err as Error)?.message || err);
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

checkAndSeed();
