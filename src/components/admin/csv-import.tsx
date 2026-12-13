"use client";

import { Download } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { importProducts, type ImportResult } from "@/app/admin/actions/products";
import { csvProducts, type CsvProduct } from "@/lib/csv";

const BATCH = 25;

export function CsvImport() {
  const [rows, setRows] = useState<CsvProduct[]>([]);
  const [error, setError] = useState("");
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setResult(null);
    setRows([]);
    setError("");
    if (!file) return;
    if (file.size > 5_000_000) return setError("File-i është më i madh se 5 MB.");

    const buffer = await file.arrayBuffer();
    let text = new TextDecoder("utf-8").decode(buffer);
    // Excel-i i vjetër ruan CSV pa UTF-8; atëherë lexohet si Windows-1252.
    if (text.includes("�")) text = new TextDecoder("windows-1252").decode(buffer);

    const parsed = csvProducts(text);
    if (parsed.error) return setError(parsed.error);
    if (!parsed.rows.length) return setError("File-i nuk ka rreshta me produkte.");
    setRows(parsed.rows);
  }

  async function run() {
    setRunning(true);
    setDone(0);
    const total: ImportResult = { created: 0, updated: 0, errors: [] };
    try {
      for (let i = 0; i < rows.length; i += BATCH) {
        // Rreshti 1 është titulli, prandaj produktet fillojnë nga 2.
        const part = await importProducts(rows.slice(i, i + BATCH), i + 2);
        total.created += part.created;
        total.updated += part.updated;
        total.errors.push(...part.errors);
        setDone(Math.min(i + BATCH, rows.length));
      }
      setRows([]);
    } catch {
      setError("Importi u ndërpre. Mund ta nisni përsëri me të njëjtin file.");
    }
    setResult(total);
    setRunning(false);
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div className="space-y-3 rounded-2xl border border-line bg-white p-5 text-sm">
        <p>
          Ngarkoni një file <b>.csv</b>. Kolonat e detyrueshme: <code>emri</code> dhe{" "}
          <code>cmimi</code>. Kategoritë shkruhen si te adresa e faqes, p.sh.{" "}
          <code>dermokozmetike/fytyra/serume</code>, të ndara me <code>|</code>. Produkti me
          të njëjtin SKU (ose emër, kur s&apos;ka SKU) përditësohet. Te kolona <code>foto</code> vendosen linket Cloudinary, të ndara me <code>|</code>.
        </p>
        {/* Shkarkim file-i, jo navigim mes faqeve. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/admin/produktet/shembull-csv" className="btn btn-outline">
          <Download className="size-4" aria-hidden />
          Shkarko shembullin
        </a>
        <label className="block font-medium">
          File-i CSV
          <input type="file" accept=".csv,text/csv" onChange={choose} disabled={running} className="field mt-1" />
        </label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
      </div>

      {rows.length > 0 && (
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="mb-3 text-sm font-semibold">{rows.length} produkte gati për import</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line">
                  {["Emri", "Marka", "Çmimi", "Kategoritë"].map((h) => (
                    <th key={h} className="p-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-b border-line">
                    <td className="p-2">{row.emri}</td>
                    <td className="p-2">{row.marka}</td>
                    <td className="p-2">{row.cmimi}</td>
                    <td className="p-2">{row.kategorite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={run} disabled={running} className="btn btn-primary mt-4">
            {running ? `Duke importuar… ${done}/${rows.length}` : "Importo"}
          </button>
        </div>
      )}

      {result && (
        <div role="status" className="rounded-2xl border border-line bg-white p-5 text-sm">
          <p className="font-semibold">
            U shtuan {result.created}, u përditësuan {result.updated}, me gabim {result.errors.length}.
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto text-red-700">
              {result.errors.map((e) => (
                <li key={e.row}>Rreshti {e.row}: {e.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
