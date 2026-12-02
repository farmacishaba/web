import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountNav } from "@/components/account/account-forms";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getSession } from "@/lib/auth";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Llogaria ime", robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/llogaria">) {
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Llogaria ime" }]} />
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Llogaria ime</h1>
      <div className="gap-8 lg:grid lg:grid-cols-[220px_1fr]">
        <nav aria-label="Llogaria" className="mb-6 min-w-0 space-y-3">
          <Suspense>
            <AccountNav />
          </Suspense>
          <Suspense>
            <AdminLink />
          </Suspense>
          <form action={signOut}>
            <button type="submit" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 hover:underline">
              <LogOut className="size-4" aria-hidden />
              Dil
            </button>
          </form>
        </nav>
        <div className="min-w-0">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface" />}>
            {children}
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function AdminLink() {
  const session = await getSession();
  if (session?.profile?.role !== "admin") return null;
  return (
    // Lidhje e plotë: paneli ka kornizën e vet.
    <a href="/admin" className="btn btn-outline">Paneli admin</a>
  );
}
