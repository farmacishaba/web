"use client";

import { ChevronDown, Plus, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import { saveProduct } from "@/app/admin/actions/products";
import { slugify } from "@/lib/format";
import type { CategoryNode } from "@/lib/types";
import { Input, Message, Submit, Textarea } from "../ui/form";
import { ImageLinks } from "./image-links";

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
  const brandList = useId();
  const errors = state.errors ?? {};
  const brandName = brands.find((b) => b.id === product.brandId)?.name ?? "";

  // `onSubmit` ruan vlerat e shkruara kur serveri kthen gabim.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-5 pb-24">
      <input type="hidden" name="id" value={product.id} />

      <Card title="Produkti">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Emri"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            placeholder="p.sh. Avène Cleanance Serum 30 ml"
            className="sm:col-span-2"
          />
          <Input
            label="Marka"
            name="brandName"
            list={brandList}
            defaultValue={brandName}
            autoComplete="off"
            placeholder="Shkruani ose zgjidhni"
            hint="Nëse marka s'ekziston, krijohet vetë."
            className="sm:col-span-2"
          />
          <datalist id={brandList}>
            {brands.map((b) => (
              <option key={b.id} value={b.name} />
            ))}
          </datalist>
          <Input label="Çmimi (L)" name="price" required inputMode="numeric" defaultValue={product.price} error={errors.price} placeholder="p.sh. 2400" />
          <Input
            label="Çmimi para zbritjes (opsional)"
            name="oldPrice"
            inputMode="numeric"
            defaultValue={product.oldPrice}
            error={errors.oldPrice}
            hint="Plotësoje vetëm kur ka ofertë."
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-6">
          <Check name="inStock" label="Në gjendje" defaultChecked={product.inStock} />
          <Check name="isActive" label="Shfaqet në website" defaultChecked={product.isActive} />
        </div>
      </Card>

      <Card title="Foto">
        <ImageLinks name="images" initial={product.images} multiple label="Linku i fotos nga Cloudinary. E para është kryesorja." />
      </Card>

      <Card title="Kategoria">
        <CategorySelect tree={tree} selected={product.categoryIds} />
      </Card>

      <Card title="Përshkrimi">
        <div className="space-y-4">
          <Textarea label="Përshkrim i shkurtër" name="shortDescription" rows={2} maxLength={500} defaultValue={product.shortDescription} hint="Del te karta e produktit, 1–2 fjali." />
          <Textarea label="Përshkrimi i plotë (opsional)" name="description" rows={5} defaultValue={product.description} />
        </div>
      </Card>

      <details className="group rounded-2xl border border-line bg-white" open={!!(errors.slug || errors.sku)}>
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-semibold [&::-webkit-details-marker]:hidden">
          Më shumë detaje (opsionale)
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-4 px-5 pb-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="SKU / kodi" name="sku" defaultValue={product.sku} />
            <Input label="Barkodi" name="barcode" inputMode="numeric" defaultValue={product.barcode} />
          </div>
          <Textarea label="Mënyra e përdorimit" name="usage" defaultValue={product.usage} />
          <Textarea label="Përbërësit" name="ingredients" defaultValue={product.ingredients} />
          <Textarea label="Paralajmërime" name="warnings" defaultValue={product.warnings} />
          <Input
            label="Adresa e faqes (slug)"
            name="slug"
            defaultValue={product.slug}
            placeholder={slugify(name)}
            hint="Lëreni bosh: krijohet vetë nga emri."
          />
        </div>
      </details>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <Message state={state} />
          </div>
          <Link href="/admin/produktet" className="btn btn-outline">Anulo</Link>
          <Submit pending={pending} className="px-8 py-3">Ruaj produktin</Submit>
        </div>
      </div>
    </form>
  );
}

type Option = { id: string; name: string; children: Option[] };

/** Kategoria zgjidhet me 3 lista: kryesore → grupi → nënkategoria. */
function CategorySelect({ tree, selected }: { tree: CategoryNode[]; selected: string[] }) {
  // Rruga e çdo kategorie: [niveli 1, niveli 2, niveli 3]
  const paths = new Map<string, string[]>();
  const walk = (nodes: CategoryNode[], trail: string[]) => {
    for (const node of nodes) {
      const path = [...trail, node.id];
      paths.set(node.id, path);
      walk(node.children, path);
    }
  };
  walk(tree, []);

  const [rows, setRows] = useState<string[][]>(() => {
    const initial = selected.map((id) => paths.get(id)).filter((p): p is string[] => !!p);
    return initial.length ? initial : [[]];
  });

  const setLevel = (row: number, level: number, id: string) =>
    setRows((current) =>
      current.map((path, i) => (i === row ? [...path.slice(0, level), ...(id ? [id] : [])] : path)),
    );

  return (
    <div className="space-y-3">
      {rows.map((path, row) => {
        const levels: Option[][] = [tree];
        for (const id of path) {
          const node = levels.at(-1)!.find((n) => n.id === id);
          if (!node?.children.length) break;
          levels.push(node.children);
        }
        return (
          <div key={row} className="flex flex-wrap items-end gap-2 rounded-xl bg-surface p-3">
            {path.length > 0 && <input type="hidden" name="categoryIds" value={path.at(-1)} />}
            {levels.map((options, level) => (
              <label key={level} className="min-w-40 flex-1 text-xs font-medium text-muted">
                {["Kategoria", "Grupi", "Nënkategoria"][level]}
                <select
                  value={path[level] ?? ""}
                  onChange={(e) => setLevel(row, level, e.target.value)}
                  className="field mt-1 text-ink"
                >
                  <option value="">{level === 0 ? "Zgjidhni…" : "Të gjitha"}</option>
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </label>
            ))}
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => setRows((current) => current.filter((_, i) => i !== row))}
                aria-label="Hiq këtë kategori"
                className="mb-1 rounded-full p-2 text-red-700 hover:bg-red-50"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => setRows((current) => [...current, []])}
        className="flex items-center gap-1 text-sm font-medium text-primary-strong hover:underline"
      >
        <Plus className="size-4" aria-hidden />
        Shfaqe edhe në një kategori tjetër
      </button>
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
