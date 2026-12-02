"use server";

import { headers } from "next/headers";
import { contactEmail, sendEmail } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { field, formValues, isEmail, normalizePhone, type FormState } from "@/lib/validation";

// Kufizim i thjeshtë për instancë, kundër dërgimeve të përsëritura.
const recent = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < 3_600_000);
  hits.push(now);
  if (recent.size > 5000) recent.clear();
  recent.set(key, hits);
  return hits.length > 5;
}

export async function sendContact(_: FormState, data: FormData): Promise<FormState> {
  const values = formValues(data);
  const message = {
    name: field(data, "name", 100),
    phone: field(data, "phone", 30),
    email: field(data, "email"),
    message: field(data, "message", 3000),
  };

  const errors: Record<string, string> = {};
  if (!message.name) errors.name = "Shkruani emrin.";
  if (!message.email && !message.phone) errors.phone = "Lini një telefon ose email.";
  if (message.phone && !normalizePhone(message.phone)) errors.phone = "Numri nuk është i saktë.";
  if (message.email && !isEmail(message.email)) errors.email = "Email-i nuk është i saktë.";
  if (message.message.length < 10) errors.message = "Shkruani mesazhin (të paktën 10 shkronja).";
  if (Object.keys(errors).length) return { errors, values };

  const sent: FormState = { ok: true, message: "Mesazhi u dërgua. Do t'ju përgjigjemi së shpejti." };
  if (field(data, "website")) return sent; // robot

  const { email } = await getSettings();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "lokal";
  if (tooMany(ip) || !(await sendEmail(contactEmail(email, message)))) {
    return { values, message: `Mesazhi nuk u dërgua. Na shkruani direkt te ${email}.` };
  }
  return sent;
}
