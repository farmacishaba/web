import type { ProductQuery, SortKey } from "./types";

// Parametrat e URL-së së listave: ?marka=…&min=…&max=…&gjendje=1&rendit=…&faqe=…

export const PAGE_SIZE = 24;

export const sortOptions: { value: string; key: SortKey; label: string }[] = [
  { value: "te-rejat", key: "newest", label: "Më të rejat" },
  { value: "cmimi-rritje", key: "price_asc", label: "Çmimi ↑" },
  { value: "cmimi-zbritje", key: "price_desc", label: "Çmimi ↓" },
  { value: "a-z", key: "name", label: "A–Z" },
];

export type SearchParams = Record<string, string | string[] | undefined>;

export const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

function positiveInt(value: string | string[] | undefined) {
  const text = first(value)?.trim();
  if (!text) return undefined;
  const number = Number(text);
  return Number.isInteger(number) && number >= 0 && number <= 100_000_000
    ? number
    : undefined;
}

export function parseListing(params: SearchParams) {
  const brands = [params.marka ?? []].flat().filter(Boolean).slice(0, 50).sort();
  const sort = sortOptions.find((o) => o.value === first(params.rendit)) ?? sortOptions[0];
  const page = Math.min(Math.max(positiveInt(params.faqe) ?? 1, 1), 1000);

  const filters = {
    brands: brands.length ? brands : undefined,
    min: positiveInt(params.min),
    max: positiveInt(params.max),
    inStock: first(params.gjendje) === "1" || undefined,
  };

  const query: ProductQuery = {
    ...filters,
    sort: sort.key,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };

  const activeCount =
    brands.length +
    (filters.min !== undefined ? 1 : 0) +
    (filters.max !== undefined ? 1 : 0) +
    (filters.inStock ? 1 : 0);

  return { query, filters, sort: sort.value, page, activeCount };
}

/** URL-ja e së njëjtës listë me faqe tjetër. */
export function pageHref(pathname: string, params: SearchParams, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "faqe") continue;
    for (const item of [value ?? []].flat()) search.append(key, item);
  }
  if (page > 1) search.set("faqe", String(page));
  const text = search.toString();
  return text ? `${pathname}?${text}` : pathname;
}
