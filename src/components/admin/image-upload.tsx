"use client";

import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 1600;

/** Zvogëlon fotot e mëdha të telefonit para ngarkimit. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  return blob ?? file;
}

/** Ngarkon foto në Storage dhe i dërgon URL-të me formularin. */
export function ImageUpload({
  name,
  initial,
  folder,
  multiple,
  label,
}: {
  name: string;
  initial: string[];
  folder: "produktet" | "kategorite" | "markat" | "artikujt";
  multiple?: boolean;
  label: string;
}) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = [...(input.files ?? [])];
    if (!files.length) return;
    setBusy(true);
    setError("");
    const storage = createClient().storage.from("media");

    for (const file of files) {
      try {
        const blob = await shrink(file);
        const type = blob.type || file.type;
        const path = `${folder}/${crypto.randomUUID()}.${type.split("/")[1]}`;
        const result = await storage.upload(path, blob, {
          contentType: type,
          cacheControl: "31536000",
        });
        if (result.error) throw result.error;
        const url = storage.getPublicUrl(path).data.publicUrl;
        setImages((current) => (multiple ? [...current, url] : [url]));
      } catch (e) {
        setError(`“${file.name}” nuk u ngarkua: ${(e as Error).message}`);
      }
    }
    setBusy(false);
    input.value = "";
  }

  const toFront = (url: string) =>
    setImages((current) => [url, ...current.filter((i) => i !== url)]);

  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <ul className="flex flex-wrap gap-3">
        {images.map((url, i) => (
          <li key={url} className="w-28">
            <input type="hidden" name={name} value={url} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Foto ${i + 1}`} className="size-28 rounded-xl border border-line object-contain" />
            <div className="mt-1 flex justify-between">
              {multiple && i > 0 ? (
                <button type="button" onClick={() => toFront(url)} aria-label="Bëje kryesore" title="Bëje kryesore" className="p-1 text-primary-strong">
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
              ) : (
                <span className="p-1 text-[11px] text-muted">{multiple && "Kryesore"}</span>
              )}
              <button type="button" onClick={() => setImages((c) => c.filter((x) => x !== url))} aria-label="Hiq foton" className="p-1 text-red-700">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          </li>
        ))}
        <li>
          <label className="grid size-28 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-center text-xs text-muted hover:border-primary-strong focus-within:border-primary-strong">
            <span>
              <ImagePlus className="mx-auto mb-1 size-6" aria-hidden />
              {busy ? "Duke ngarkuar…" : "Ngarko"}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} disabled={busy} onChange={upload} className="sr-only" />
          </label>
        </li>
      </ul>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
