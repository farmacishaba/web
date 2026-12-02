import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Empty, Pager, PageHeader } from "@/components/admin/ui";
import { ProductPlaceholder } from "@/components/product/product-image";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { first, pageHref } from "@/lib/listing";
import { toggleProduct } from "../actions/products";

export const metadata: Metadata = { title: "Produktet" };

const PAGE = 30;

type Row = {
  id: string; name: string; slug: string; sku: string | null; price: number;
  inStock: boolean; isActive: boolean; image: string | null; brandName: string | null;
};

export default async function ProductsPage({ searchParams }: PageProps<"/admin/produktet">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = first(params.q) ?? "";
  const filter = first(params.filtri) ?? "";
  const page = Math.max(1, Number(first(params.faqe)) || 1);
  const { data, error } = await supabase.rpc("admin_products", {
    p_query: q || null,
    p_filter: filter || null,
    p_limit: PAGE,
    p_offset: (page - 1) * PAGE,
  });
  const items: Row[] = data?.items ?? [];

  return (
    <>
      <PageHeader title="Produktet">
        <Link href="/admin/produktet/import" className="btn btn-outline bg-white">Import CSV</Link>
        <Link href="/admin/produktet/i-ri" className="btn btn-primary">Shto produkt</Link>
      </PageHeader>
      {first(params.ruajtur) && (
        <p role="status" className="mb-4 rounded-xl bg-secondary-light px-4 py-3 text-sm text-accent">Produkti u ruajt.</p>
      )}
      <Form key={`${q}|${filter}`} action="/admin/produktet" className="mb-5 flex flex-wrap gap-3">
        <input type="search" name="q" defaultValue={q} placeholder="Kërko me emër, markë, SKU ose barkod" aria-label="Kërko" className="field max-w-md flex-1" />
        <select name="filtri" defaultValue={filter} aria-label="Filtri" className="field w-auto">
          <option value="">Të gjitha</option>
          <option value="out">Jashtë gjendjes</option>
          <option value="hidden">Joaktive</option>
          <option value="nophoto">Pa foto</option>
        </select>
        <button type="submit" className="btn btn-primary">Kërko</button>
      </Form>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error.message}</p>}
      <p className="mb-3 text-sm text-muted">{data?.total ?? 0} produkte</p>

      {items.length === 0 ? (
        <Empty>Nuk u gjet asnjë produkt.</Empty>
      ) : (
        <ul className="space-y-2">
          {items.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" className="size-full object-contain" />
                ) : (
                  <ProductPlaceholder />
                )}
              </span>
              <Link href={`/admin/produktet/${p.id}`} className="min-w-40 flex-1 text-sm hover:text-primary-strong">
                <span className="font-medium">{p.name}</span>
                <span className="block text-xs text-muted">
                  {[p.brandName, p.sku, formatPrice(p.price)].filter(Boolean).join(" · ")}
                </span>
              </Link>
              <Toggle id={p.id} column="in_stock" on={p.inStock} labels={["Në gjendje", "Jashtë gjendjes"]} />
              <Toggle id={p.id} column="is_active" on={p.isActive} labels={["Aktiv", "Joaktiv"]} />
              <Link href={`/admin/produktet/${p.id}`} className="btn btn-outline">Ndrysho</Link>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pages={Math.ceil((data?.total ?? 0) / PAGE)} href={(n) => pageHref("/admin/produktet", params, n)} />
    </>
  );
}

function Toggle({ id, column, on, labels }: { id: string; column: string; on: boolean; labels: [string, string] }) {
  return (
    <form action={toggleProduct}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="column" value={column} />
      <input type="hidden" name="value" value={String(!on)} />
      <button type="submit" title="Klikoni për ta ndryshuar" className={`rounded-full px-3 py-1.5 text-xs font-medium ${on ? "bg-secondary-light text-accent" : "bg-red-50 text-red-800"}`}>
        {labels[on ? 0 : 1]}
      </button>
    </form>
  );
}
