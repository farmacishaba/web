import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { business, locations, type PharmacyLocation } from "@/config/business";
import { createPublicClient } from "./supabase/public";

export type StoreSettings = {
  email: string;
  phone: string | null;
  social: { facebook: string | null; instagram: string | null };
  shippingFee: number;
  locations: PharmacyLocation[];
};

/** Vlerat e config-ut, të mbishkruara nga tabela `settings` kur ekzistojnë. */
export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");

  const { data, error } = await createPublicClient()
    .from("settings")
    .select("key, value");
  if (error) console.error(`[cilësimet] ${error.message}`);

  const saved = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));

  return {
    email: saved.contact?.email ?? business.email,
    phone: saved.contact?.phone ?? business.phone,
    social: { ...business.social, ...saved.contact?.social },
    shippingFee: saved.shipping_fee ?? business.shippingFee,
    locations: Object.values(locations).map((location) => ({
      ...location,
      ...saved.locations?.[location.id],
    })),
  };
}
