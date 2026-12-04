"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireOwnerSession } from "@/lib/auth";

export async function deletePriceListAction(formData: FormData) {
  const session = await requireOwnerSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.priceList.deleteMany({ where: { id, userId: session.businessId } });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
