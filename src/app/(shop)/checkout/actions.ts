"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getSession } from "@/lib/auth";
import { customerEmail, pharmacyEmail, sendEmail } from "@/lib/email";
import { getOrder, ORDER_COOKIE } from "@/lib/order-data";
import { getSettings } from "@/lib/settings";
import { createAdminClient } from "@/lib/supabase/admin";
import { field, formValues, isEmail, normalizePhone, type FormState } from "@/lib/validation";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseItems(text: string) {
  try {
    const items: unknown = JSON.parse(text);
    if (!Array.isArray(items) || items.length > 50) return [];
    return items
      .filter(
        (i) => UUID.test(i?.id) && Number.isInteger(i?.quantity) && i.quantity > 0,
      )
      .map((i) => ({ id: i.id as string, quantity: Math.min(i.quantity as number, 99) }));
  } catch {
    return [];
  }
}

function orderError(message: string) {
  const [code, ...rest] = message.split(":");
  const detail = rest.join(":");
  switch (code) {
    case "STOCK":
      return `Jashtë gjendjes: ${detail}. Hiqeni nga shporta për të vazhduar.`;
    case "MISSING":
      return "Një produkt në shportë nuk është më i disponueshëm. Hiqeni për të vazhduar.";
    case "PRICE":
      return "Çmimet u ndryshuan ndërkohë. Kontrolloni totalin e ri dhe dërgojeni përsëri.";
    case "EMPTY":
      return "Shporta është bosh.";
    case "RATE":
      return "Keni dërguar disa porosi brenda pak kohe. Na telefononi ose provoni më vonë.";
    default:
      console.error(`[porosia] ${message}`);
      return "Porosia nuk u dërgua. Provoni përsëri ose na telefononi.";
  }
}

export async function placeOrder(_: FormState, data: FormData): Promise<FormState> {
  const values = formValues(data);
  const method = field(data, "method") === "pickup" ? "pickup" : "delivery";
  const order = {
    firstName: field(data, "firstName", 60),
    lastName: field(data, "lastName", 60),
    phone: normalizePhone(field(data, "phone", 30)),
    email: field(data, "email").toLowerCase(),
    method,
    pickup: field(data, "pickup"),
    city: field(data, "city", 80),
    street: field(data, "street", 200),
    note: field(data, "note", 500),
    items: parseItems(field(data, "items", 5000)),
    expectedTotal: Number(field(data, "expectedTotal", 12)),
  };

  const errors: Record<string, string> = {};
  if (!order.firstName) errors.firstName = "Shkruani emrin.";
  if (!order.lastName) errors.lastName = "Shkruani mbiemrin.";
  if (!order.phone) errors.phone = "Shkruani një numër shqiptar, p.sh. 069 123 4567.";
  if (order.email && !isEmail(order.email)) errors.email = "Email-i nuk është i saktë.";
  if (method === "delivery") {
    if (!order.city) errors.city = "Shkruani qytetin.";
    if (!order.street) errors.street = "Shkruani adresën.";
  } else if (order.pickup !== "durres" && order.pickup !== "golem") {
    errors.pickup = "Zgjidhni farmacinë.";
  }
  if (Object.keys(errors).length) {
    return { errors, values, message: "Kontrolloni fushat e shënuara." };
  }
  if (!order.items.length) return { values, message: "Shporta është bosh." };
  // Fushë e fshehur: e plotësojnë vetëm robotët.
  if (field(data, "website")) return { values, message: orderError("BOT") };

  let placed: { id: string; orderNumber: string };
  try {
    const session = await getSession();
    const { data: result, error } = await createAdminClient().rpc("place_order", {
      p: order,
      p_user: session?.user.id ?? null,
    });
    if (error) return { values, message: orderError(error.message) };
    placed = result;
  } catch (error) {
    return { values, message: orderError((error as Error).message) };
  }

  (await cookies()).set(ORDER_COOKIE, placed.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  after(async () => {
    const full = await getOrder(placed.id);
    if (!full) return;
    const { locations, email } = await getSettings();
    const { data: setting } = await createAdminClient()
      .from("settings")
      .select("value")
      .eq("key", "order_notification_email")
      .maybeSingle();
    const { business } = await import("@/config/business");
    await Promise.all([
      full.email && sendEmail(customerEmail(full, locations, email)),
      sendEmail(
        pharmacyEmail(full, locations, setting?.value || business.orderNotificationEmail),
      ),
    ]);
  });

  redirect("/porosia-u-krye");
}
