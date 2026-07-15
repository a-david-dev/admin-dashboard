import { PrismaClient } from "@prisma/client";

let prisma: PrismaClient | null = null;

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb() {
  if (!prisma) {
    prisma = new PrismaClient();
  }

  return prisma;
}
