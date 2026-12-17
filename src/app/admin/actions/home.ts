"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { imageLinkHelp, isImageLink } from "@/lib/images";
import { field, formValues, type FormState } from "@/lib/validation";

/**
 * Ndryshon emrin dhe foton e një kategorie kryesore. Adresa e faqes (slug)
 * nuk ndryshon, që linket dhe kartat "Kërko sipas nevojës" të mos prishen.
 */
export async function saveHomeCategory(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  const id = field(data, "id", 36);
  const name = field(data, "name", 60);
  const image = field(data, "image", 600);

  if (!name) return { values, errors: { name: "Shkruani emrin." } };
  if (image && !isImageLink(image)) return { values, message: imageLinkHelp };

  const { error } = await supabase
    .from("categories")
    .update({ name, image_url: image || null })
    .eq("id", id)
    .eq("level", 1);
  if (error) return { values, message: `Ruajtja dështoi: ${error.message}` };

  updateTag("catalog");
  revalidatePath("/admin", "layout");
  return { ok: true, values, message: "U ruajt. Rifreskoni ballinën për ta parë." };
}
