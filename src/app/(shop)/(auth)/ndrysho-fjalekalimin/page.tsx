import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { PasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Fjalëkalim i ri", robots: { index: false } };

export default function Page() {
  return (
    <AuthCard title="Vendos fjalëkalim të ri">
      <Content />
    </AuthCard>
  );
}

async function Content() {
  await requireUser("/ndrysho-fjalekalimin");
  return (
    <>
      <PasswordForm />
      <p className="mt-4 text-sm">
        <Link href="/llogaria" className="text-primary-strong hover:underline">Shko te llogaria</Link>
      </p>
    </>
  );
}
