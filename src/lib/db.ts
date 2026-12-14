import dns from "node:dns";
import net from "node:net";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prefer IPv4 and raise Happy Eyeballs per-attempt timeout above cross-region RTT (>250ms)
// so Node 22+ does not abort valid IPv4 connections before SYN-ACK arrives.
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(3000);
}

export class DatabaseConfigurationError extends Error {
  constructor(message = "Database connection string is not configured.") {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

function createPrismaClient(): PrismaClient {
  if (typeof window !== "undefined") {
    throw new Error("Database client cannot be initialized in the browser.");
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new DatabaseConfigurationError(
      "DATABASE_URL is missing from the server environment."
    );
  }

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 25_000,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

/**
 * Returns the singleton server-side Prisma client backed by node-postgres (`pg`)
 * and the pooled Neon DATABASE_URL.
 */
export function getDb(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

/**
 * Disconnects and clears the cached Prisma/pg singletons so subsequent calls
 * to `getDb()` cleanly initialize a fresh pool.
 */
export async function disconnectDb(): Promise<void> {
  const prisma = globalForPrisma.prisma;
  const pool = globalForPrisma.pgPool;
  globalForPrisma.prisma = undefined;
  globalForPrisma.pgPool = undefined;

  if (prisma) {
    await prisma.$disconnect();
  }
  if (pool) {
    await pool.end().catch(() => {});
  }
}
