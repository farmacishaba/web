"use client";

import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { imageLinkHelp, isImageLink, isMediaLink, isVideoLink, mediaLinkHelp } from "@/lib/images";

/** Fotot vendosen me link Cloudinary; linket dërgohen me formularin. */
export function ImageLinks({
  name,
  initial,
  multiple,
  label,
  video,
  onChange,
}: {
  name: string;
  initial: string[];
  multiple?: boolean;
  label: string;
  /** Lejon edhe video (vetëm banneri). */
  video?: boolean;
  onChange?: (links: string[]) => void;
}) {
  const accept = video ? isMediaLink : isImageLink;
  const help = video ? mediaLinkHelp : imageLinkHelp;
  const id = useId();
  const [images, setImages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [broken, setBroken] = useState<string[]>([]);

  // Njofton prindin kur ndryshojnë linket (jo në hapjen e parë).
  const first = useRef(true);
  const notify = useRef(onChange);
  useEffect(() => {
    notify.current = onChange;
  });
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    notify.current?.(images);
  }, [images]);

  /** Mund të ngjiten disa linke njëherësh, të ndara me hapësirë ose rresht. */
  function add(text: string) {
    const links = text.split(/[\s|]+/).filter(Boolean);
    if (!links.length) return;
    const valid = links.filter(accept);
    if (valid.length) {
      setImages((current) =>
        multiple ? [...new Set([...current, ...valid])].slice(0, 12) : [valid[0]],
      );
    }
    const invalid = links.filter((link) => !accept(link));
    setDraft(invalid.join(" "));
    setError(invalid.length ? help : "");
  }

  const toFront = (url: string) =>
    setImages((current) => [url, ...current.filter((i) => i !== url)]);

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          inputMode="url"
          value={draft}
          placeholder="https://res.cloudinary.com/…"
          className="field min-w-0 flex-1"
          aria-invalid={!!error}
          onChange={(e) => {
            setDraft(e.target.value);
            setError("");
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (!draft && text.trim()) {
              e.preventDefault();
              add(text);
            }
          }}
          // Linku i shkruar nuk humbet kur klikohet "Ruaj".
          onBlur={() => add(draft)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add(draft);
          }}
        />
        <button type="button" onClick={() => add(draft)} className="btn btn-outline shrink-0">
          <Plus className="size-4" aria-hidden />
          Shto
        </button>
      </div>
      <p role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-red-700" : "text-muted"}`}>
        {error || `Te Cloudinary: hapni ${video ? "foton ose videon" : "foton"}, “Copy URL”, dhe ngjiteni këtu.`}
      </p>

      {images.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((url, i) => (
            <li key={url} className="w-28">
              {name && <input type="hidden" name={name} value={url} />}
              {broken.includes(url) ? (
                <span className="grid size-28 place-items-center rounded-xl border border-red-300 bg-red-50 p-2 text-center text-[11px] text-red-800">
                  Linku nuk hap asnjë foto
                </span>
              ) : isVideoLink(url) ? (
                <video
                  src={url}
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={`Video ${i + 1}`}
                  onError={() => setBroken((b) => [...b, url])}
                  className="size-28 rounded-xl border border-line bg-surface object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt={`Foto ${i + 1}`}
                  onError={() => setBroken((b) => [...b, url])}
                  className="size-28 rounded-xl border border-line object-contain"
                />
              )}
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
        </ul>
      )}
    </div>
  );
}
