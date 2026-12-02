import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { signOut } from "@/app/(shop)/llogaria/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Paneli admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col bg-surface lg:flex-row">
      <header className="border-b border-line bg-white lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r print:hidden">
        <div className="lg:sticky lg:top-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Image src="/logo.png" alt="Farmaci Shaba" width={1330} height={274} sizes="160px" className="h-auto w-36" />
          </div>
          <Suspense>
            <AdminNav />
          </Suspense>
          <div className="flex gap-4 px-6 pb-3 text-sm lg:flex-col lg:gap-2">
            {/* Lidhje e plotë: website-i ka kornizën e vet. */}
            <a href="/" target="_blank" className="flex items-center gap-2 text-primary-strong hover:underline">
              <ExternalLink className="size-4" aria-hidden />
              Shiko website-in
            </a>
            <form action={signOut}>
              <button type="submit" className="text-red-700 hover:underline">Dil</button>
            </form>
          </div>
        </div>
      </header>
      <main className="min-w-0 flex-1 p-4 lg:p-8 print:p-0">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}

/** Asgjë nga paneli nuk shfaqet pa rolin admin. */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
