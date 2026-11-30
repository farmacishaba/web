/** Çmim në Lekë: 3600 → "3 600 L" (me hapësirë të pandashme). */
export function formatPrice(amount: number) {
  const digits = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${digits} L`;
}

/** Përqindja e zbritjes për badge-in "-20%"; `null` kur nuk ka zbritje. */
export function discountPercent(price: number, oldPrice: number | null) {
  if (!oldPrice || oldPrice <= price) return null;
  const percent = Math.round((1 - price / oldPrice) * 100);
  return percent > 0 ? percent : null;
}

/** Normalizim për kërkim dhe slug: "Kremë" → "kreme". */
export function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function slugify(text: string) {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
