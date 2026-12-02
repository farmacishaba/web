import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Harrova fjalëkalimin", robots: { index: false } };

export default function Page() {
  return (
    <AuthCard title="Harrova fjalëkalimin">
      <ResetForm />
    </AuthCard>
  );
}
