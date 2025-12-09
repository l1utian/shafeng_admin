import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// 简单的连接探活脚本，用于确认 Prisma 能否正常连上数据库
async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.error("缺少 DATABASE_URL 环境变量，无法执行连接测试。");
    process.exit(1);
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  let exitCode = 0;

  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("Prisma 数据库连接成功。");
  } catch (error) {
    exitCode = 1;
    console.error("Prisma 数据库连接失败：", error);
  } finally {
    await prisma.$disconnect().catch((disconnectError) => {
      console.warn("断开 Prisma 连接时出错：", disconnectError);
    });
    await pool.end().catch((poolError) => {
      console.warn("关闭数据库连接池时出错：", poolError);
    });
  }

  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

main().catch((error) => {
  console.error("连接测试运行异常：", error);
  process.exit(1);
});
