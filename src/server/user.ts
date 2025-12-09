"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type UserItem = {
  id: number;
  userName: string;
  phone: string;
  createTime: Date;
};

export async function createUserAction(formData: FormData) {
  const userName = (formData.get("userName") as string | null)?.trim();
  const phone = (formData.get("phone") as string | null)?.trim();
  const password = (formData.get("password") as string | null)?.trim();

  if (!userName || !phone || !password) {
    return;
  }

  await prisma.user.create({
    data: { userName, phone, password },
  });

  revalidatePath("/");
}

export async function getUsers(): Promise<UserItem[]> {
  return prisma.user.findMany({
    orderBy: { createTime: "desc" },
    select: {
      id: true,
      userName: true,
      phone: true,
      createTime: true,
    },
  });
}
