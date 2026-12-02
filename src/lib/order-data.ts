import "server-only";
import type { Order } from "./orders";
import { createAdminClient } from "./supabase/admin";

/** Mban id-në e porosisë së fundit për faqen e konfirmimit. */
export const ORDER_COOKIE = "fs-porosia";

/** Lexim me çelësin sekret: përdoret vetëm me id të verifikuar nga serveri. */
export async function getOrder(id: string): Promise<Order | null> {
  const db = createAdminClient();
  const [order, items] = await Promise.all([
    db.from("orders").select("*").eq("id", id).maybeSingle(),
    db.from("order_items").select("*").eq("order_id", id).order("product_name"),
  ]);
  return order.data ? { ...order.data, items: items.data ?? [] } : null;
}
