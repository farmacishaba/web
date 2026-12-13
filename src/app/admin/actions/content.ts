"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { imageLinkHelp, isImageLink } from "@/lib/images";
import { field, formValues, isEmail, type FormState } from "@/lib/validation";

/** Kthen true kur është vendosur një link që faqja s'mund ta hapë. */
const badImage = (data: FormData) => {
  const url = field(data, "image", 600);
  return !!url && !isImageLink(url);
};

function changed(tag: "catalog" | "posts" | "settings") {
  updateTag(tag);
  revalidatePath("/admin", "layout");
}

const duplicate = (code: string | undefined) => code === "23505";

export async function saveCategory(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  if (badImage(data)) return { values, message: imageLinkHelp };
  const id = field(data, "id", 36);
  const name = field(data, "name", 100);
  const slug = slugify(field(data, "slug", 100) || name);
  if (!slug) return { values, errors: { name: "Shkruani emrin." } };

  const row = {
    name,
    slug,
    parent_id: field(data, "parentId", 36) || null,
    sort_order: Number.parseInt(field(data, "sortOrder", 6), 10) || 0,
    description: field(data, "description", 500) || null,
    image_url: field(data, "image", 500) || null,
  };
  // `path` dhe `level` llogariten nga databaza.
  const { error } = id
    ? await supabase.from("categories").update(row).eq("id", id)
    : await supabase.from("categories").insert({ ...row, path: slug, level: 1 });
  if (error) {
    return {
      values,
      message: duplicate(error.code)
        ? "Ekziston një kategori me këtë emër në të njëjtin vend."
        : `Ruajtja dështoi: ${error.message}`,
    };
  }
  changed("catalog");
  redirect("/admin/kategorite");
}

export async function deleteCategory(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = field(data, "id", 36);
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    redirect(`/admin/kategorite/${id}?gabim=${error.code === "23503" ? "femije" : "fshirje"}`);
  }
  changed("catalog");
  redirect("/admin/kategorite");
}

export async function saveBrand(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  if (badImage(data)) return { values, message: imageLinkHelp };
  const id = field(data, "id", 36);
  const name = field(data, "name", 80);
  if (!slugify(name)) return { values, errors: { name: "Shkruani emrin." } };

  const row = {
    name,
    logo_url: field(data, "image", 500) || null,
    main_category_id: field(data, "categoryId", 36) || null,
    is_featured: data.get("isFeatured") === "on",
  };
  // Slug-u nuk ndryshon pas krijimit, që linket të mos prishen.
  const { error } = id
    ? await supabase.from("brands").update(row).eq("id", id)
    : await supabase.from("brands").insert({ ...row, slug: slugify(name) });
  if (error) {
    return {
      values,
      message: duplicate(error.code) ? "Kjo markë ekziston." : `Ruajtja dështoi: ${error.message}`,
    };
  }
  changed("catalog");
  redirect("/admin/markat");
}

export async function deleteBrand(data: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("brands").delete().eq("id", field(data, "id", 36));
  if (error) throw new Error(error.message);
  changed("catalog");
  redirect("/admin/markat");
}

export async function savePost(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  if (badImage(data)) return { values, message: imageLinkHelp };
  const id = field(data, "id", 36);
  const title = field(data, "title", 200);
  const content = field(data, "content", 50000);
  const published = data.get("published") === "on";

  const errors: Record<string, string> = {};
  if (!slugify(title)) errors.title = "Shkruani titullin.";
  if (published && !content) errors.content = "Artikulli i publikuar duhet të ketë përmbajtje.";
  if (Object.keys(errors).length) return { errors, values };

  const row = {
    title,
    excerpt: field(data, "excerpt", 300) || null,
    content,
    image_url: field(data, "image", 500) || null,
    published,
    published_at: published
      ? field(data, "publishedAt", 40) || new Date().toISOString()
      : null,
  };
  let { error } = id
    ? await supabase.from("posts").update(row).eq("id", id)
    : await supabase.from("posts").insert({ ...row, slug: slugify(title) });
  if (!id && duplicate(error?.code)) {
    ({ error } = await supabase
      .from("posts")
      .insert({ ...row, slug: `${slugify(title)}-${Date.now().toString(36)}` }));
  }
  if (error) return { values, message: `Ruajtja dështoi: ${error.message}` };
  changed("posts");
  redirect("/admin/artikujt");
}

export async function deletePost(data: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("posts").delete().eq("id", field(data, "id", 36));
  if (error) throw new Error(error.message);
  changed("posts");
  redirect("/admin/artikujt");
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const MONTH_DAY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export async function saveSettings(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = formValues(data);
  const errors: Record<string, string> = {};

  const fee = Number(field(data, "shippingFee", 8));
  if (!Number.isInteger(fee) || fee < 0) errors.shippingFee = "Shkruani një numër.";

  const notification = field(data, "notificationEmail");
  if (!isEmail(notification)) errors.notificationEmail = "Email i pasaktë.";
  const email = field(data, "email");
  if (!isEmail(email)) errors.email = "Email i pasaktë.";

  const link = (name: string) => {
    const value = field(data, name, 300);
    if (value && !/^https:\/\//.test(value)) errors[name] = "Linku duhet të fillojë me https://";
    return value || null;
  };

  /** Dy ora bosh = pa orar; njëra bosh = gabim. */
  const hours = (prefix: string) => {
    const open = field(data, `${prefix}Open`, 5);
    const close = field(data, `${prefix}Close`, 5);
    if (!open && !close) return null;
    if (!TIME.test(open) || !TIME.test(close)) {
      errors[`${prefix}Open`] = "Plotësoni të dyja orët.";
      return null;
    }
    return { open, close };
  };

  const locations: Record<string, unknown> = {};
  for (const id of ["durres", "golem"]) {
    const summerHours = hours(`${id}Summer`);
    let summer = null;
    if (summerHours) {
      // Fusha e datës jep "2026-06-01"; ruhet vetëm muaji dhe dita.
      const from = field(data, `${id}From`, 10).slice(-5);
      const to = field(data, `${id}To`, 10).slice(-5);
      if (!MONTH_DAY.test(from) || !MONTH_DAY.test(to)) {
        errors[`${id}From`] = "Zgjidhni datën e fillimit dhe mbarimit.";
      } else summer = { from, to, hours: summerHours };
    }
    locations[id] = {
      street: field(data, `${id}Street`, 200) || null,
      phone: field(data, `${id}Phone`, 30) || null,
      hours: hours(id),
      summer,
    };
  }

  const contact = {
    email,
    phone: field(data, "phone", 30) || null,
    social: { facebook: link("facebook"), instagram: link("instagram") },
  };

  if (Object.keys(errors).length) {
    return { errors, values, message: "Kontrolloni fushat e shënuara." };
  }

  const { error } = await supabase.from("settings").upsert([
    { key: "shipping_fee", value: fee, is_public: true },
    { key: "order_notification_email", value: notification, is_public: false },
    { key: "contact", value: contact, is_public: true },
    { key: "locations", value: locations, is_public: true },
  ]);
  if (error) return { values, message: `Ruajtja dështoi: ${error.message}` };
  changed("settings");
  return { ok: true, values, message: "Cilësimet u ruajtën." };
}
