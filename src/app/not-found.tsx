import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/layout/search-box";
import { SiteShell } from "@/components/layout/site-shell";
import { getCategoryTree } from "@/lib/catalog";
import { categoryHref } from "@/lib/menu";

export const metadata: Metadata = { title: "Faqja nuk u gjet" };

export default async function NotFound() {
  const tree = await getCategoryTree();
  return (
    <SiteShell>
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-6xl font-bold text-primary-strong">404</p>
        <h1 className="mt-3 text-2xl font-semibold">Faqja nuk u gjet</h1>
        <p className="mt-2 text-muted">
          Faqja që kërkuat nuk ekziston ose ende nuk është gati. Kërkoni produktin
          ose zgjidhni një kategori.
        </p>
        <div className="mt-6">
          <SearchBox />
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {tree.map((category) => (
            <li key={category.id}>
              <Link href={categoryHref(category.path)} className="btn btn-outline">
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}
