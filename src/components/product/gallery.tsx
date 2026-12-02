"use client";

import { X, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { ProductPlaceholder } from "./product-image";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = images[index];

  if (!current) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line">
        <ProductPlaceholder />
      </div>
    );
  }

  // Me maus: zmadhim që ndjek kursorin. Me prekje: hapet pamja e plotë.
  function move(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    setOrigin(
      `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`,
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-label="Zmadho foton"
        onPointerMove={move}
        onPointerLeave={() => setOrigin(null)}
        onClick={() => dialog.current?.showModal()}
        className="relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line"
      >
        <Image
          src={current}
          alt={name}
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain p-4 transition-transform duration-150"
          style={origin ? { transform: "scale(2.2)", transformOrigin: origin } : undefined}
        />
        <ZoomIn className="absolute bottom-3 right-3 size-5 text-muted lg:hidden" aria-hidden />
      </button>

      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((image, i) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Foto ${i + 1}`}
                aria-current={i === index}
                className={`relative block size-16 overflow-hidden rounded-xl border-2 ${i === index ? "border-primary-strong" : "border-line"}`}
              >
                <Image src={image} alt="" fill sizes="64px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        aria-label={name}
        className="m-0 size-full max-h-none max-w-none overflow-auto bg-white p-0"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Mbyll"
          className="fixed right-3 top-3 z-10 rounded-full border border-line bg-white p-2"
        >
          <X className="size-5" aria-hidden />
        </button>
        <div className="relative mx-auto aspect-square w-[200%] sm:w-full sm:max-w-3xl">
          <Image src={current} alt={name} fill sizes="200vw" className="object-contain" />
        </div>
      </dialog>
    </div>
  );
}
