import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

export interface PrismaRuntimeDiagnostics {
  mode: "sqlite" | "external";
  hadEnvDatabaseUrl: boolean;
  seedAssetExists: boolean;
  chosenLocation: "primary" | "tmpdir" | "external";
  dbExists: boolean;
  dbSize: number;
  seededFromFallback: boolean;
}

const MIN_POPULATED_SQLITE_BYTES = 4096;

function isWritableDirAndFile(dirPath: string, filePath: string): boolean {
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    const probe = path.join(dirPath, `.db-write-probe-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, "");
    fs.unlinkSync(probe);
    if (fs.existsSync(filePath)) {
      const fd = fs.openSync(filePath, "r+");
      fs.closeSync(fd);
    }
    return true;
  } catch {
    return false;
  }
}

function getFileSize(filePath: string): number {
  try {
    return fs.existsSync(filePath) ? fs.statSync(filePath).size : 0;
  } catch {
    return 0;
  }
}

function findSeedDbCandidate(excludePath?: string): string | null {
  const candidates = [
    path.resolve(process.cwd(), ".next", "habbito-seed.db"),
    path.resolve(process.cwd(), "prisma", "dev.db"),
    path.resolve(process.cwd(), "hbuilds", "source", "prisma", "dev.db"),
  ];
  for (const candidate of candidates) {
    if (excludePath && path.resolve(candidate) === path.resolve(excludePath)) {
      continue;
    }
    if (getFileSize(candidate) >= MIN_POPULATED_SQLITE_BYTES) {
      return candidate;
    }
  }
  return null;
}

function parseSqliteTargetPath(rawFileSpec: string): string {
  const [withoutQuery] = rawFileSpec.split("?");
  let rawPath = withoutQuery || "./dev.db";
  if (/^\/\/\/[A-Za-z]:/.test(rawPath)) {
    rawPath = rawPath.slice(3);
  } else if (rawPath.startsWith("///") && process.platform !== "win32") {
    rawPath = rawPath.slice(2);
  }

  if (path.isAbsolute(rawPath)) {
    return path.resolve(rawPath);
  }
  if (rawPath.startsWith("./prisma/") || rawPath.startsWith("prisma/")) {
    return path.resolve(process.cwd(), rawPath);
  }
  return path.resolve(process.cwd(), "prisma", rawPath);
}

function resolveDatabaseConfig(): {
  url: string | undefined;
  diagnostics: PrismaRuntimeDiagnostics;
} {
  const rawEnv = process.env.DATABASE_URL?.trim();
  const hadEnvDatabaseUrl = Boolean(rawEnv);
  const seedAssetExists = getFileSize(path.resolve(process.cwd(), ".next", "habbito-seed.db")) >= MIN_POPULATED_SQLITE_BYTES;

  if (rawEnv && !rawEnv.startsWith("file:")) {
    return {
      url: rawEnv,
      diagnostics: {
        mode: "external",
        hadEnvDatabaseUrl,
        seedAssetExists,
        chosenLocation: "external",
        dbExists: true,
        dbSize: 0,
        seededFromFallback: false,
      },
    };
  }

  const fileSpec = rawEnv ? rawEnv.slice("file:".length) : "./dev.db";
  const queryIndex = fileSpec.indexOf("?");
  const querySuffix = queryIndex >= 0 ? fileSpec.slice(queryIndex) : "";
  const primaryPath = parseSqliteTargetPath(fileSpec);
  const primaryWritable = isWritableDirAndFile(path.dirname(primaryPath), primaryPath);

  let chosenPath = primaryPath;
  let chosenLocation: "primary" | "tmpdir" = "primary";
  let seededFromFallback = false;

  if (primaryWritable) {
    if (getFileSize(primaryPath) < MIN_POPULATED_SQLITE_BYTES) {
      const seedCandidate = findSeedDbCandidate(primaryPath);
      if (seedCandidate) {
        fs.copyFileSync(seedCandidate, primaryPath);
        seededFromFallback = true;
      }
    }
  } else {
    chosenPath = path.join(os.tmpdir(), "habbito-dev.db");
    chosenLocation = "tmpdir";
    if (getFileSize(chosenPath) < MIN_POPULATED_SQLITE_BYTES) {
      const primaryHasData = getFileSize(primaryPath) >= MIN_POPULATED_SQLITE_BYTES ? primaryPath : null;
      const seedCandidate = primaryHasData ?? findSeedDbCandidate(chosenPath);
      if (seedCandidate) {
        fs.copyFileSync(seedCandidate, chosenPath);
        seededFromFallback = true;
      }
    }
  }

  const resolvedUrl = `file:${chosenPath.replace(/\\/g, "/")}${querySuffix}`;
  process.env.DATABASE_URL = resolvedUrl;

  return {
    url: resolvedUrl,
    diagnostics: {
      mode: "sqlite",
      hadEnvDatabaseUrl,
      seedAssetExists,
      chosenLocation,
      dbExists: fs.existsSync(chosenPath),
      dbSize: getFileSize(chosenPath),
      seededFromFallback,
    },
  };
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaDiagnostics: PrismaRuntimeDiagnostics | undefined;
};

function initPrisma(): { client: PrismaClient; diagnostics: PrismaRuntimeDiagnostics } {
  if (globalForPrisma.prisma && globalForPrisma.prismaDiagnostics) {
    return {
      client: globalForPrisma.prisma,
      diagnostics: globalForPrisma.prismaDiagnostics,
    };
  }

  const { url, diagnostics } = resolveDatabaseConfig();
  const client = new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  globalForPrisma.prisma = client;
  globalForPrisma.prismaDiagnostics = diagnostics;
  return { client, diagnostics };
}

const initialized = initPrisma();
export const prisma = initialized.client;

export function getPrismaDiagnostics(): PrismaRuntimeDiagnostics {
  return initialized.diagnostics;
}
