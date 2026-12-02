import { ChevronRight, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { adminCategories, type AdminCategory } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Kategoritë" };

export default async function CategoriesPage() {
  const { tree } = await adminCategories();
  return (
    <>
      <PageHeader title="Kategoritë">
        <Link href="/admin/kategorite/e-re" className="btn btn-primary">Shto kategori kryesore</Link>
      </PageHeader>
      <ul className="max-w-3xl space-y-3">
        {tree.map((node) => (
          <li key={node.id} className="rounded-2xl border border-line bg-white p-3">
            <Node node={node} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Node({ node }: { node: AdminCategory }) {
  const children = node.children as AdminCategory[];
  const row = (
    <span className="flex flex-1 items-center justify-between gap-3">
      <span className={node.level === 1 ? "font-semibold" : "text-sm"}>{node.name}</span>
      <span className="flex items-center gap-1">
        {node.level < 3 && (
          <Link href={`/admin/kategorite/e-re?prindi=${node.id}`} aria-label={`Shto nënkategori te ${node.name}`} title="Shto nënkategori" className="rounded-full p-2 text-primary-strong hover:bg-primary-light">
            <Plus className="size-4" aria-hidden />
          </Link>
        )}
        <Link href={`/admin/kategorite/${node.id}`} className="rounded-full px-3 py-1.5 text-xs font-medium text-primary-strong hover:bg-primary-light">
          Ndrysho
        </Link>
      </span>
    </span>
  );

  if (!children.length) return <div className="flex pl-6">{row}</div>;
  return (
    <details className="[&[open]>summary>svg]:rotate-90">
      <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 transition-transform" aria-hidden />
        {row}
      </summary>
      <ul className="ml-4 border-l border-line pl-2">
        {children.map((child) => (
          <li key={child.id}>
            <Node node={child} />
          </li>
        ))}
      </ul>
    </details>
  );
}
