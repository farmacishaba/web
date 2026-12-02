"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { statusFlow, type DeliveryMethod, type OrderStatus } from "@/lib/orders";
import { field } from "@/lib/validation";

export async function setOrderStatus(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = field(data, "id", 36);
  const status = field(data, "status", 30) as OrderStatus;
  const method = field(data, "method", 20) as DeliveryMethod;
  if (!statusFlow[method]?.includes(status)) return;

  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
}
