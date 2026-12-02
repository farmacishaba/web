"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { field, formValues, normalizePhone, type FormState } from "@/lib/validation";

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

export async function saveProfile(_: FormState, data: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const values = formValues(data);
  const phoneText = field(data, "phone", 30);
  const phone = phoneText ? normalizePhone(phoneText) : null;
  const first_name = field(data, "firstName", 60);
  const last_name = field(data, "lastName", 60);

  const errors: Record<string, string> = {};
  if (!first_name) errors.firstName = "Shkruani emrin.";
  if (!last_name) errors.lastName = "Shkruani mbiemrin.";
  if (phoneText && !phone) errors.phone = "Numri nuk është i saktë.";
  if (Object.keys(errors).length) return { errors, values };

  const { error } = await supabase
    .from("profiles")
    .update({ first_name, last_name, phone })
    .eq("id", user.id);
  if (error) return { values, message: "Ruajtja dështoi. Provoni përsëri." };
  revalidatePath("/llogaria", "layout");
  return { ok: true, values, message: "Të dhënat u ruajtën." };
}

export async function saveAddress(_: FormState, data: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const values = formValues(data);
  const phone = normalizePhone(field(data, "phone", 30));
  const address = {
    label: field(data, "label", 40) || null,
    first_name: field(data, "firstName", 60),
    last_name: field(data, "lastName", 60),
    phone,
    city: field(data, "city", 80),
    street: field(data, "street", 200),
    note: field(data, "note", 500) || null,
    is_default: data.get("isDefault") === "on",
  };

  const errors: Record<string, string> = {};
  if (!address.first_name) errors.firstName = "Shkruani emrin.";
  if (!address.last_name) errors.lastName = "Shkruani mbiemrin.";
  if (!phone) errors.phone = "Shkruani një numër shqiptar.";
  if (!address.city) errors.city = "Shkruani qytetin.";
  if (!address.street) errors.street = "Shkruani adresën.";
  if (Object.keys(errors).length) return { errors, values };

  const id = field(data, "id", 36);
  if (address.is_default) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }
  const { error } = id
    ? await supabase.from("addresses").update(address).eq("id", id).eq("user_id", user.id)
    : await supabase.from("addresses").insert({ ...address, user_id: user.id });
  if (error) return { values, message: "Ruajtja dështoi. Provoni përsëri." };

  revalidatePath("/llogaria/adresat");
  redirect("/llogaria/adresat");
}

export async function deleteAddress(data: FormData) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("addresses")
    .delete()
    .eq("id", field(data, "id", 36))
    .eq("user_id", user.id);
  revalidatePath("/llogaria/adresat");
}
