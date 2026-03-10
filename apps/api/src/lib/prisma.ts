import { PrismaClient } from "@prisma/client";
import { env } from "./env";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  return new PrismaClient({
    log: env.isProduction ? ["warn", "error"] : ["warn", "error"],
  });
}

export const prisma = env.databaseEnabled
  ? globalForPrisma.prisma ?? createPrismaClient()
  : null;

if (!env.isProduction && prisma) {
  globalForPrisma.prisma = prisma;
}
