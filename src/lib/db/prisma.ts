import "server-only";

import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { serverEnv } from "@/config/env.server";

const adapter = new PrismaLibSql({
  url: serverEnv.DATABASE_URL,
  authToken: serverEnv.DATABASE_TOKEN
});

const createPrismaClient = () => {
  return new PrismaClient({ adapter });
};

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: ReturnType<typeof createPrismaClient>;
};

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export { prisma };
