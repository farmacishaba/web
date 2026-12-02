import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignInForm } from "@/components/auth/auth-forms";
import { first, type SearchParams } from "@/lib/listing";
import { safePath } from "@/lib/validation";

export const metadata: Metadata = { title: "Hyr", robots: { index: false } };

const errors: Record<string, string> = {
  linku: "Linku nuk është i vlefshëm ose ka skaduar. Provoni përsëri.",
  google: "Hyrja me Google dështoi.",
};

export default function Page({ searchParams }: PageProps<"/hyr">) {
  return (
    <AuthCard title="Hyr në llogari">
      <Content searchParams={searchParams} />
    </AuthCard>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  return (
    <SignInForm
      next={safePath(first(params.next), "")}
      error={errors[first(params.gabim) ?? ""]}
    />
  );
}
