"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { sortOptions } from "@/lib/listing";
import { Drawer } from "../ui/drawer";

export type FilterProps = {
  subcategories: { name: string; href: string }[];
  brands: { slug: string; name: string; count: number }[];
  selected: { brands?: string[]; min?: number; max?: number; inStock?: true };
  priceRange: { min: number | null; max: number | null };
};

/** Parametrat që nuk janë filtra dhe duhen ruajtur. */
const KEPT = ["q", "kategoria", "rendit"];

function useApply() {
  const router = useRouter();
  const pathname = usePathname();
  const current = useSearchParams();
  const [pending, startTransition] = useTransition();

  return {
    pending,
    current,
    pathname,
    go(search: URLSearchParams) {
      const text = search.toString();
      startTransition(() => {
        router.push(text ? `${pathname}?${text}` : pathname, { scroll: false });
      });
    },
  };
}

function Fields({ onApplied, ...props }: FilterProps & { onApplied?: () => void }) {
  const { go, current, pathname, pending } = useApply();
  const { subcategories, brands, selected, priceRange } = props;

  const kept = () => {
    const search = new URLSearchParams();
    for (const key of KEPT) {
      const value = current.get(key);
      if (value) search.set(key, value);
    }
    return search;
  };
  const clearHref = `${pathname}${kept().size ? `?${kept()}` : ""}`;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = kept();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value !== "") search.append(key, value);
    }
    go(search);
    onApplied?.();
  }

  const active = !!(selected.brands || selected.inStock) ||
    selected.min !== undefined || selected.max !== undefined;

  return (
    <div className="space-y-6">
      {subcategories.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Nënkategoritë</h2>
          <ul className="space-y-1.5">
            {subcategories.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={onApplied} className="text-sm text-muted hover:text-primary-strong">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* `key` rivendos fushat kur ndryshon URL-ja */}
      <form key={current.toString()} onSubmit={submit} className="space-y-6">
        {brands.length > 1 && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Marka</legend>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {brands.map((brand) => (
                <label key={brand.slug} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="marka"
                    value={brand.slug}
                    defaultChecked={selected.brands?.includes(brand.slug)}
                    className="size-4 accent-primary-strong"
                  />
                  <span className="flex-1">{brand.name}</span>
                  <span className="text-xs text-muted">{brand.count}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Çmimi (L)</legend>
          <div className="flex items-center gap-2">
            <input
              type="number" name="min" min={0} inputMode="numeric" aria-label="Çmimi minimal"
              placeholder={priceRange.min?.toString() ?? "Nga"}
              defaultValue={selected.min}
              className="field"
            />
            <span aria-hidden>–</span>
            <input
              type="number" name="max" min={0} inputMode="numeric" aria-label="Çmimi maksimal"
              placeholder={priceRange.max?.toString() ?? "Deri"}
              defaultValue={selected.max}
              className="field"
            />
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" name="gjendje" value="1" defaultChecked={selected.inStock} className="size-4 accent-primary-strong" />
          Vetëm në gjendje
        </label>

        <div className="flex flex-col gap-2">
          <button type="submit" disabled={pending} className="btn btn-primary">
            Apliko filtrat
          </button>
          {active && (
            <Link href={clearHref} onClick={onApplied} className="text-center text-sm text-primary-strong hover:underline">
              Pastro filtrat
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}

export function FilterSidebar(props: FilterProps) {
  return <Fields {...props} />;
}

export function FilterDrawer({ activeCount, ...props }: FilterProps & { activeCount: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-outline lg:hidden">
        <SlidersHorizontal className="size-4" aria-hidden />
        Filtrat{activeCount > 0 && ` (${activeCount})`}
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filtrat" side="right">
        <div className="p-4">
          {open && <Fields {...props} onApplied={() => setOpen(false)} />}
        </div>
      </Drawer>
    </>
  );
}

export function SortSelect({ value }: { value: string }) {
  const { go, current } = useApply();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Rendit:</span>
      <select
        aria-label="Renditja"
        value={value}
        onChange={(e) => {
          const search = new URLSearchParams(current);
          search.set("rendit", e.target.value);
          search.delete("faqe");
          go(search);
        }}
        className="field w-auto cursor-pointer rounded-full"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}
