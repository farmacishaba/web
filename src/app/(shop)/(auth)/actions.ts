"use server";

import { redirect } from "next/navigation";
import { business } from "@/config/business";
import { createClient } from "@/lib/supabase/server";
import {
  field,
  formValues,
  isEmail,
  normalizePhone,
  safePath,
  type FormState,
} from "@/lib/validation";

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || business.url;
const confirmUrl = (next: string) =>
  `${siteUrl()}/auth/konfirmo?next=${encodeURIComponent(next)}`;

const password = (data: FormData, name = "password") => {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
};

function authError(code: string | undefined) {
  switch (code) {
    case "invalid_credentials":
      return "Email-i ose fjalëkalimi është i gabuar.";
    case "email_not_confirmed":
      return "Konfirmoni fillimisht email-in: hapni linkun që ju dërguam.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Shumë përpjekje. Prisni disa minuta dhe provoni përsëri.";
    case "weak_password":
      return "Fjalëkalimi është shumë i dobët.";
    case "same_password":
      return "Zgjidhni një fjalëkalim ndryshe nga i mëparshmi.";
    default:
      console.error(`[hyrja] ${code}`);
      return "Diçka shkoi keq. Provoni përsëri.";
  }
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const values = formValues(data);
  const email = field(data, "email");
  if (!isEmail(email) || !password(data)) {
    return { values, message: "Shkruani email-in dhe fjalëkalimin." };
  }
  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signInWithPassword({
    email,
    password: password(data),
  });
  if (error) return { values, message: authError(error.code) };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", result.user.id)
    .maybeSingle();
  redirect(safePath(field(data, "next"), profile?.role === "admin" ? "/admin" : "/llogaria"));
}

export async function signUp(_: FormState, data: FormData): Promise<FormState> {
  const values = formValues(data);
  const firstName = field(data, "firstName", 60);
  const lastName = field(data, "lastName", 60);
  const email = field(data, "email");
  const phoneText = field(data, "phone", 30);
  const phone = phoneText ? normalizePhone(phoneText) : null;

  const errors: Record<string, string> = {};
  if (!firstName) errors.firstName = "Shkruani emrin.";
  if (!lastName) errors.lastName = "Shkruani mbiemrin.";
  if (!isEmail(email)) errors.email = "Email-i nuk është i saktë.";
  if (phoneText && !phone) errors.phone = "Numri nuk është i saktë.";
  if (password(data).length < 8) errors.password = "Të paktën 8 karaktere.";
  if (Object.keys(errors).length) {
    return { errors, values, message: "Kontrolloni fushat e shënuara." };
  }

  const next = safePath(field(data, "next"));
  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signUp({
    email,
    password: password(data),
    options: {
      emailRedirectTo: confirmUrl(next),
      data: { first_name: firstName, last_name: lastName, phone },
    },
  });
  if (error) return { values, message: authError(error.code) };
  if (result.session) redirect(next);

  // I njëjti mesazh edhe kur email-i ekziston, që të mos zbulohen llogaritë.
  return {
    ok: true,
    message: `Ju dërguam një email te ${email}. Hapni linkun për të aktivizuar llogarinë.`,
  };
}

export async function requestReset(_: FormState, data: FormData): Promise<FormState> {
  const email = field(data, "email");
  if (!isEmail(email)) {
    return { values: { email }, message: "Shkruani një email të saktë." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: confirmUrl("/ndrysho-fjalekalimin"),
  });
  if (error?.code?.startsWith("over_")) return { message: authError(error.code) };
  if (error) console.error(`[rikthimi] ${error.code}`);
  return {
    ok: true,
    message: "Nëse ekziston një llogari me këtë email, do të merrni një link për fjalëkalim të ri.",
  };
}

export async function updatePassword(_: FormState, data: FormData): Promise<FormState> {
  const next = password(data);
  const errors: Record<string, string> = {};
  if (next.length < 8) errors.password = "Të paktën 8 karaktere.";
  else if (next !== password(data, "passwordRepeat")) {
    errors.passwordRepeat = "Fjalëkalimet nuk përputhen.";
  }
  if (Object.keys(errors).length) return { errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return { message: authError(error.code) };
  return { ok: true, message: "Fjalëkalimi u ndryshua." };
}

export async function signInWithGoogle(data: FormData) {
  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: confirmUrl(safePath(field(data, "next"))) },
  });
  redirect(error || !result.url ? "/hyr?gabim=google" : result.url);
}
