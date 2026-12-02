import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/** Korniza e faqeve me tekst. */
export function StaticPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: title }]} />
      <article className="max-w-3xl">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <div className="mt-4 space-y-4 leading-7 [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_a]:text-primary-strong [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {children}
        </div>
      </article>
    </div>
  );
}
