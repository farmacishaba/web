import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";

export type Profile = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
};

/** Përdoruesi i loguar (i verifikuar nga Supabase) me profilin, ose `null`. */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, first_name, last_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, user, profile: profile as Profile | null };
});

export async function requireUser(next = "/llogaria") {
  const session = await getSession();
  if (!session) redirect(`/hyr?next=${encodeURIComponent(next)}`);
  return session;
}

/** Thirret në çdo faqe dhe veprim të adminit. RLS e mbron edhe databazën. */
export async function requireAdmin() {
  const session = await requireUser("/admin");
  if (session.profile?.role !== "admin") redirect("/llogaria");
  return session;
}
