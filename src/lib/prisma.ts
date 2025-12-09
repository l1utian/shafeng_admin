import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// 复用单例，避免开发模式下热重载导致的连接过多
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pool?: Pool;
};

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("缺少 DATABASE_URL，无法初始化数据库连接");
}

const pool =
  globalForPrisma.pool ??
  (connectionString ? new Pool({ connectionString }) : undefined);

const adapter = pool ? new PrismaPg(pool) : undefined;

// Prisma 7 需要显式传入 driver adapter
export const prisma =
  globalForPrisma.prisma ??
  (adapter
    ? new PrismaClient({ adapter })
    : (() => {
        throw new Error("Prisma 初始化失败：未找到数据库适配器");
      })());

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  if (pool) {
    globalForPrisma.pool = pool;
  }
}
