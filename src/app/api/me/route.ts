import { Prisma } from "@/generated/prisma/client";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return NextResponse.json({ message: "未提供 token" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ message: "token 无效" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        userName: true,
        phone: true,
        createTime: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "用户不存在或已被删除" },
        { status: 401 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("获取当前用户接口异常", error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json(
        { message: "数据库连接失败，请确认数据库服务已启动" },
        { status: 503 }
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json(
        { message: `数据库请求错误（${error.code}）` },
        { status: 500 }
      );
    }
    const message =
      error instanceof Error
        ? `获取当前用户失败：${error.message}`
        : "获取当前用户失败";
    return NextResponse.json({ message }, { status: 500 });
  }
}
