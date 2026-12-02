/**
 * Numër shqiptar në formatin +355…, ose `null` kur s'është i vlefshëm.
 * Pranon "069 123 4567", "+355691234567", "00355 69 123 4567", "052 22 33 44".
 */
export function normalizePhone(input: string) {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("00355")) digits = digits.slice(5);
  else if (digits.startsWith("+355")) digits = digits.slice(4);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  else return null;
  if (digits.startsWith("0")) digits = digits.slice(1);
  // Celular: 6[6-9] + 7 shifra. Fiks: kodi i qytetit (2–5) + 6–7 shifra.
  return /^(6[6-9]\d{7}|[2-5]\d{6,8})$/.test(digits) ? `+355${digits}` : null;
}

export const isEmail = (value: string) =>
  value.length <= 200 && /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/.test(value);

/** Fusha tekst nga formulari, e pastruar dhe me gjatësi të kufizuar. */
export function field(data: FormData, name: string, max = 200) {
  const value = data.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Vetëm rrugë të brendshme, që të mos ketë ridrejtim jashtë site-it. */
export function safePath(value: string | null | undefined, fallback = "/llogaria") {
  return value && /^\/(?![/\\])/.test(value) && !/[\r\n\t]/.test(value) ? value : fallback;
}

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Vlerat e dërguara, që formulari të mos zbrazet pas një gabimi. */
  values?: Record<string, string>;
};

export function formValues(data: FormData) {
  return Object.fromEntries(
    [...data].filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && !/password|fjalekalim/i.test(entry[0]),
    ),
  );
}
