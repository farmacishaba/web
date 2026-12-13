/**
 * Lexues CSV: thonjëza, rreshta shumëfishë brenda qelizave dhe ndarës `,` ose
 * `;` (Excel-i me gjuhë shqipe përdor `;`).
 */
export function parseCsv(input: string) {
  const text = input.replace(/^﻿/, "");
  const firstLine = text.split(/\r?\n/, 1)[0];
  const separator =
    firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell !== "" || row.length) rows.push([...row, cell]);

  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export const productColumns = [
  "emri", "marka", "kategorite", "cmimi", "cmimi_vjeter", "ne_gjendje", "sku",
  "barkodi", "pershkrimi_shkurter", "pershkrimi", "perdorimi", "perberesit",
  "paralajmerime", "aktiv", "foto",
] as const;

export type CsvProduct = Partial<Record<(typeof productColumns)[number], string>>;

/** Rreshtat si objekte sipas titujve të rreshtit të parë. */
export function csvProducts(text: string): { rows: CsvProduct[]; error?: string } {
  const [header, ...body] = parseCsv(text);
  const keys = (header ?? []).map((h) =>
    h.trim().toLowerCase().replaceAll("ç", "c").replaceAll("ë", "e").replace(/\s+/g, "_"),
  );
  if (!keys.includes("emri") || !keys.includes("cmimi")) {
    return { rows: [], error: "Rreshti i parë duhet të ketë të paktën kolonat “emri” dhe “cmimi”." };
  }
  const rows = body.map((cells) =>
    Object.fromEntries(
      keys.flatMap((key, i) =>
        (productColumns as readonly string[]).includes(key)
          ? [[key, (cells[i] ?? "").trim()]]
          : [],
      ),
    ),
  );
  return { rows };
}

/** "3 600 L", "3600", "3.600" → 3600; `null` kur s'është numër i plotë. */
export function parsePrice(value: string) {
  const digits = value.replace(/(lek[eë]?|l|all)\s*$/i, "").replace(/[\s. ]/g, "");
  return /^\d{1,8}$/.test(digits) ? Number(digits) : null;
}

export function parseYesNo(value: string | undefined, fallback = true) {
  const text = (value ?? "").trim().toLowerCase();
  if (!text) return fallback;
  return !["jo", "0", "false", "no"].includes(text);
}
