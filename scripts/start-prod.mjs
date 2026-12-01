import { execSync, spawn } from "node:child_process";
import path from "node:path";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./dev.db";
}

try {
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
  execSync("npx tsx prisma/seed-if-empty.ts", { stdio: "inherit" });
} catch (err) {
  console.warn("[start-prod] Pre-start DB check warning:", err?.message || err);
}

const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const args = ["start", ...process.argv.slice(2)];

const child = spawn(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
