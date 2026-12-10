"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { ProductPlaceholder } from "../product/product-image";

type Props = {
  categories?: { name: string; path: string }[];
  autoFocus?: boolean;
};

export function SearchBox({ categories = [], autoFocus }: Props) {
  const router = useRouter();
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [results, setResults] = useState<{ key: string; items: ProductCardData[] }>();
  const [open, setOpen] = useState(false);

  const term = query.trim();
  const params = new URLSearchParams({ q: term });
  if (category) params.set("kategoria", category);
  const key = params.toString();
  const items = results?.key === key ? results.items : null;

  useEffect(() => {
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/sugjerime?${key}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data: ProductCardData[] = await response.json();
        setResults({ key, items: data });
      } catch {
        // Kërkesa u anulua ose s'ka internet: mbetet kërkimi me Enter.
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, key]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!term) return;
    setOpen(false);
    router.push(`/kerko?${key}`);
  }

  const showPanel = open && term.length >= 2 && items !== null;

  return (
    <div
      ref={root}
      className="relative w-full"
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <form
        role="search"
        onSubmit={submit}
        className="flex items-center rounded-full border border-line bg-white p-1 focus-within:border-primary-strong focus-within:ring-2 focus-within:ring-primary-light"
      >
        {categories.length > 0 && (
          <select
            aria-label="Kategoria"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="max-w-40 shrink-0 cursor-pointer truncate rounded-full border-r border-line bg-transparent py-1.5 pl-3 pr-1 text-sm text-muted outline-none focus-visible:bg-primary-light focus-visible:outline-none"
          >
            <option value="">Të gjitha</option>
            {categories.map((c) => (
              <option key={c.path} value={c.path}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <input
          type="search"
          name="q"
          value={query}
          autoFocus={autoFocus}
          autoComplete="off"
          maxLength={100}
          aria-label="Kërko produkte"
          aria-controls={showPanel ? listId : undefined}
          placeholder="Kërko produktin ose markën"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm outline-none"
        />
        <button
          type="submit"
          aria-label="Kërko"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary hover:bg-primary-dark"
        >
          <Search className="size-4" aria-hidden />
        </button>
      </form>

      {showPanel && (
        <div
          id={listId}
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-auto rounded-2xl border border-line bg-white p-2 shadow-xl"
        >
          {items.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted">
              Nuk u gjet asnjë produkt për “{term}”.
            </p>
          ) : (
            <>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/produkt/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                        {item.image ? (
                          <Image src={item.image} alt="" fill sizes="48px" className="object-contain" />
                        ) : (
                          <ProductPlaceholder />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>
                      <span className="shrink-0 text-sm font-semibold text-primary-strong">
                        {formatPrice(item.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/kerko?${key}`}
                onClick={() => setOpen(false)}
                className="mt-1 block rounded-xl p-2 text-center text-sm font-medium text-primary-strong hover:bg-primary-light"
              >
                Shiko të gjitha rezultatet
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
