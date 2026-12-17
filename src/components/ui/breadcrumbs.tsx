import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { absolute } from "@/lib/seo";
import { JsonLd } from "../seo/json-ld";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "Faqja Kryesore", href: "/" }, ...items];
  return (
    <nav aria-label="Vendndodhja" className="py-3 text-xs text-muted">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            ...(item.href && { item: absolute(item.href) }),
          })),
        }}
      />
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((item, i) => (
          <Fragment key={`${item.name}-${i}`}>
            {i > 0 && (
              <li aria-hidden>
                <ChevronRight className="size-3" />
              </li>
            )}
            <li>
              {item.href ? (
                <Link href={item.href} className="hover:text-primary-strong">{item.name}</Link>
              ) : (
                <span aria-current="page" className="text-ink">{item.name}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
