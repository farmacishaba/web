import type { Metadata } from "next";
import Link from "next/link";
import { CsvImport } from "@/components/admin/csv-import";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Import CSV" };

export default async function ImportPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/produktet" className="text-sm text-primary-strong hover:underline">← Produktet</Link>
      <PageHeader title="Importo produkte me CSV" />
      <CsvImport />
    </>
  );
}
