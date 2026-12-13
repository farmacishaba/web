import { requireAdmin } from "@/lib/auth";
import { productColumns, type CsvProduct } from "@/lib/csv";

const examples: CsvProduct[] = [
  {
    emri: "Shembull Serum Hidratues 30 ml",
    marka: "Avene",
    kategorite: "dermokozmetike/fytyra/serume|dermokozmetike/fytyra/hidratimi",
    cmimi: "2400",
    cmimi_vjeter: "2800",
    ne_gjendje: "po",
    sku: "SHEMBULL-001",
    barkodi: "",
    pershkrimi_shkurter: "Serum i lehtë për lëkurë të dehidratuar.",
    pershkrimi: "Përshkrimi i plotë i produktit.",
    perdorimi: "Aplikohet mëngjes e mbrëmje mbi lëkurë të pastër.",
    perberesit: "",
    paralajmerime: "Vetëm për përdorim të jashtëm.",
    aktiv: "jo",
    foto: "",
  },
];

export async function GET() {
  await requireAdmin();
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const lines = [
    productColumns.join(";"),
    ...examples.map((row) => productColumns.map((c) => cell(row[c] ?? "")).join(";")),
  ];
  // BOM që Excel-i t'i lexojë saktë ë dhe ç.
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="shembull-produktet.csv"',
    },
  });
}
