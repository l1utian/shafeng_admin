import { Prisma } from "@/generated/prisma/client";
import { signToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "请求体不是有效的 JSON" },
      { status: 400 },
    );
  }

  const { userName, password } = (body ?? {}) as {
    userName?: unknown;
    password?: unknown;
  };

  if (typeof userName !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { message: "用户名或密码格式不正确" },
      { status: 400 },
    );
  }

  const normalizedUserName = userName.trim();
  const normalizedPassword = password.trim();

  if (!normalizedUserName || !normalizedPassword) {
    return NextResponse.json(
      { message: "用户名或密码不能为空" },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.user.findFirst({
      where: { userName: normalizedUserName },
    });

    if (!user || user.password !== normalizedPassword) {
      return NextResponse.json(
        { message: "用户名或密码错误" },
        { status: 401 },
      );
    }

    const token = signToken({
      id: user.id,
      userName: user.userName,
      phone: user.phone,
      ts: Date.now(),
    });

    return NextResponse.json({
      token,
    });
  } catch (error) {
    console.error("登录接口异常", error);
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
        ? `登录接口处理异常：${error.message}`
        : "登录接口处理异常";
    return NextResponse.json({ message }, { status: 500 });
  }
}
