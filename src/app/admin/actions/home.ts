"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { MAX_HOME_CARDS, type HomeCard } from "@/lib/home";
import { imageLinkHelp, isImageLink, isMediaLink, mediaLinkHelp } from "@/lib/images";
import { field, type FormState } from "@/lib/validation";

function changed() {
  updateTag("settings");
  revalidatePath("/admin", "layout");
}

/** Banneri i ballinës: link foto ose video; bosh = vetëm logoja. */
export async function saveHero(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const url = field(data, "hero", 600);
  if (url && !isMediaLink(url)) return { message: mediaLinkHelp };

  const { error } = await supabase
    .from("settings")
    .upsert({ key: "hero", value: { url }, is_public: true });
  if (error) return { message: `Ruajtja dështoi: ${error.message}` };
  changed();
  return { ok: true, message: "Banneri u ruajt. Rifreskoni Faqen Kryesore për ta parë." };
}

/** Kartat e "Kategoritë kryesore": cilat kategori, me çfarë emri dhe foto, në çfarë radhe. */
export async function saveHomeCards(_: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  let cards: HomeCard[];
  try {
    const parsed: unknown = JSON.parse(field(data, "cards", 20_000) || "[]");
    if (!Array.isArray(parsed)) throw new Error();
    cards = parsed.map((c) => ({
      categoryId: String(c?.categoryId ?? "").slice(0, 36),
      title: String(c?.title ?? "").trim().slice(0, 60),
      image: String(c?.image ?? "").trim().slice(0, 600),
    }));
  } catch {
    return { message: "Të dhënat nuk u lexuan. Rifreskoni faqen dhe provoni përsëri." };
  }

  if (cards.some((c) => !c.categoryId)) return { message: "Zgjidhni kategorinë për çdo kartë." };
  if (cards.length > MAX_HOME_CARDS) return { message: `Lejohen deri në ${MAX_HOME_CARDS} karta.` };
  if (cards.some((c) => c.image && !isImageLink(c.image))) return { message: imageLinkHelp };

  const ids = [...new Set(cards.map((c) => c.categoryId))];
  const { data: found } = await supabase.from("categories").select("id").in("id", ids);
  if ((found?.length ?? 0) !== ids.length) {
    return { message: "Një nga kategoritë nuk ekziston më. Rifreskoni faqen." };
  }

  const { error } = await supabase
    .from("settings")
    .upsert({ key: "home_categories", value: cards, is_public: true });
  if (error) return { message: `Ruajtja dështoi: ${error.message}` };
  changed();
  return { ok: true, message: "U ruajt. Rifreskoni Faqen Kryesore për ta parë." };
}

/** Kthen kartat si në fillim: 4 kategoritë kryesore. */
export async function resetHomeCards(): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("settings").delete().eq("key", "home_categories");
  if (error) return { message: `Dështoi: ${error.message}` };
  changed();
  return { ok: true, message: "U kthyen 4 kategoritë kryesore." };
}
