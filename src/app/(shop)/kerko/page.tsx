import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchBox } from "@/components/layout/search-box";
import { ListingSkeleton, Results } from "@/components/listing/product-listing";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { first, type SearchParams } from "@/lib/listing";

export const metadata: Metadata = {
  title: "Kërkimi",
  description: "Kërkoni produkte dhe marka në Farmaci Shaba.",
  robots: { index: false },
};

export default function SearchPage({ searchParams }: PageProps<"/kerko">) {
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Kërkimi" }]} />
      <Suspense fallback={<ListingSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = first((await searchParams).q)?.trim();

  if (!query) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h1 className="mb-5 text-2xl font-bold">Çfarë po kërkoni?</h1>
        <SearchBox />
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Rezultatet për “{query}”</h1>
      <Results
        pathname="/kerko"
        searchParams={searchParams}
        emptyText="Provoni një fjalë tjetër ose emrin e markës."
      />
    </>
  );
}
