import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "@/components/auth/auth-forms";
import { first, type SearchParams } from "@/lib/listing";
import { safePath } from "@/lib/validation";

export const metadata: Metadata = { title: "Regjistrohu", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/regjistrohu">) {
  return (
    <AuthCard title="Krijo llogari">
      <Content searchParams={searchParams} />
    </AuthCard>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <SignUpForm next={safePath(first((await searchParams).next), "")} />;
}
