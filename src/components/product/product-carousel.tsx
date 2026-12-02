"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, type ReactNode } from "react";

/** Rresht që rrëshqet me gisht, me shigjeta në desktop. */
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (direction: number) => {
    const element = track.current;
    element?.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow =
    "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white shadow-md hover:text-primary-strong lg:grid";

  return (
    <div className="relative">
      <button type="button" onClick={() => scroll(-1)} aria-label="Mbrapa" className={`${arrow} -left-4`}>
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <ul
        ref={track}
        aria-label={label}
        className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4"
      >
        {children}
      </ul>
      <button type="button" onClick={() => scroll(1)} aria-label="Përpara" className={`${arrow} -right-4`}>
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}

export const carouselItem =
  "w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-3rem)/4)]";
