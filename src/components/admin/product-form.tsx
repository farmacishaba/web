"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveProduct } from "@/app/admin/actions/products";
import { normalizeText, slugify } from "@/lib/format";
import type { CategoryNode } from "@/lib/types";
import { Input, Message, Submit, Textarea } from "../ui/form";
import { ImageUpload } from "./image-upload";

export type ProductFormValues = {
  id: string;
  name: string;
  slug: string;
  brandId: string;
  price: string;
  oldPrice: string;
  inStock: boolean;
  isActive: boolean;
  sku: string;
  barcode: string;
  shortDescription: string;
  description: string;
  usage: string;
  ingredients: string;
  warnings: string;
  images: string[];
  categoryIds: string[];
};

export function ProductForm({
  product,
  brands,
  tree,
}: {
  product: ProductFormValues;
  brands: { id: string; name: string }[];
  tree: CategoryNode[];
}) {
  const [state, action, pending] = useActionState(saveProduct, {});
  const [name, setName] = useState(product.name);
  const errors = state.errors ?? {};

  // `onSubmit` ruan vlerat e shkruara kur serveri kthen gabim.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
      <input type="hidden" name="id" value={product.id} />
      <div className="space-y-6">
        <Card title="Të dhënat kryesore">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Emri" name="name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} className="sm:col-span-2" />
            <Input
              label="Slug (adresa e faqes)"
              name="slug"
              defaultValue={product.slug}
              placeholder={slugify(name)}
              hint="Lëreni bosh që të krijohet automatikisht."
              className="sm:col-span-2"
            />
            <label className="block text-sm font-medium">
              Marka
              <select name="brandId" defaultValue={product.brandId} className="field mt-1">
                <option value="">Pa markë</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>
            <Input label="SKU" name="sku" defaultValue={product.sku} />
            <Input label="Çmimi (L)" name="price" required inputMode="numeric" defaultValue={product.price} error={errors.price} />
            <Input label="Çmimi i vjetër (opsional)" name="oldPrice" inputMode="numeric" defaultValue={product.oldPrice} error={errors.oldPrice} hint="Shfaq zbritjen automatikisht." />
            <Input label="Barkodi" name="barcode" defaultValue={product.barcode} inputMode="numeric" />
          </div>
          <div className="mt-4 flex flex-wrap gap-6">
            <Check name="inStock" label="Në gjendje" defaultChecked={product.inStock} />
            <Check name="isActive" label="Aktiv (shfaqet në website)" defaultChecked={product.isActive} />
          </div>
        </Card>

        <Card title="Fotot">
          <ImageUpload name="images" initial={product.images} folder="produktet" multiple label="Fotoja e parë është kryesorja. Produkti mund të ruhet edhe pa foto." />
        </Card>

        <Card title="Përshkrimet">
          <div className="space-y-4">
            <Textarea label="Përshkrimi i shkurtër" name="shortDescription" rows={2} maxLength={500} defaultValue={product.shortDescription} />
            <Textarea label="Përshkrimi" name="description" rows={6} defaultValue={product.description} />
            <Textarea label="Mënyra e përdorimit" name="usage" defaultValue={product.usage} />
            <Textarea label="Përbërësit" name="ingredients" defaultValue={product.ingredients} />
            <Textarea label="Paralajmërime" name="warnings" defaultValue={product.warnings} />
          </div>
        </Card>
      </div>

      <div className="space-y-4 xl:sticky xl:top-4">
        <Card title="Kategoritë">
          <CategoryPicker tree={tree} selected={product.categoryIds} />
        </Card>
        <Message state={state} />
        <div className="flex gap-3">
          <Submit pending={pending} className="flex-1 py-3">Ruaj produktin</Submit>
          <Link href="/admin/produktet" className="btn btn-outline">Anulo</Link>
        </div>
      </div>
    </form>
  );
}

function CategoryPicker({ tree, selected }: { tree: CategoryNode[]; selected: string[] }) {
  const [chosen, setChosen] = useState(() => new Set(selected));
  const [filter, setFilter] = useState("");
  const term = normalizeText(filter.trim());

  const rows: { id: string; label: string; trail: string }[] = [];
  const walk = (nodes: CategoryNode[], trail: string[]) => {
    for (const node of nodes) {
      const path = [...trail, node.name];
      rows.push({ id: node.id, label: node.name, trail: path.join(" › ") });
      walk(node.children, path);
    }
  };
  walk(tree, []);

  const toggle = (id: string) =>
    setChosen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div>
      {[...chosen].map((id) => (
        <input key={id} type="hidden" name="categoryIds" value={id} />
      ))}
      <ul className="mb-3 flex flex-wrap gap-2">
        {rows.filter((r) => chosen.has(r.id)).map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => toggle(r.id)} className="rounded-full bg-primary-light px-3 py-1 text-left text-xs text-primary-strong" title="Hiqe">
              {r.trail} ✕
            </button>
          </li>
        ))}
        {chosen.size === 0 && <li className="text-xs text-muted">Asnjë kategori e zgjedhur.</li>}
      </ul>
      <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} placeholder="Kërko kategorinë" aria-label="Kërko kategorinë" className="field mb-2" />
      <ul className="max-h-72 space-y-1 overflow-y-auto">
        {rows.filter((r) => !term || normalizeText(r.trail).includes(term)).map((r) => (
          <li key={r.id}>
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input type="checkbox" checked={chosen.has(r.id)} onChange={() => toggle(r.id)} className="mt-0.5 size-4 shrink-0 accent-primary-strong" />
              <span>{r.trail}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Check({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input type="checkbox" {...props} className="size-4 accent-primary-strong" />
      {label}
    </label>
  );
}
