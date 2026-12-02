import Link from "next/link";
import { OrderList, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import type { OrderRow } from "@/lib/orders";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const [stats, pending] = await Promise.all([
    supabase.rpc("admin_stats"),
    supabase
      .from("orders")
      .select("*")
      .in("status", ["new", "confirmed", "shipping", "ready_for_pickup"])
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  if (stats.error) {
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-5 text-sm text-red-800">
        Statistikat nuk u lexuan: {stats.error.message}. Ekzekutoni{" "}
        <code>supabase/migrations/0003_orders_admin.sql</code> në Supabase.
      </p>
    );
  }
  const s = stats.data;
  const cards = [
    ["Porosi të reja sot", s.newToday, "/admin/porosite"],
    ["Porosi në pritje", s.pending, "/admin/porosite?statusi=pritje"],
    ["Totali i ditës", formatPrice(s.totalToday), "/admin/porosite"],
    ["Totali i muajit", formatPrice(s.totalMonth), "/admin/porosite"],
  ];

  return (
    <>
      <PageHeader title="Paneli kryesor">
        <Link href="/admin/produktet/i-ri" className="btn btn-primary">Shto produkt</Link>
      </PageHeader>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(([label, value, href]) => (
          <li key={label}>
            <Link href={String(href)} className="block h-full rounded-2xl border border-line bg-white p-4 hover:border-primary-strong">
              <span className="block text-xs text-muted">{label}</span>
              <span className="mt-1 block text-2xl font-bold text-primary-strong">{value}</span>
            </Link>
          </li>
        ))}
      </ul>
      {s.products === 0 && (
        <p className="mt-4 rounded-2xl bg-primary-light p-4 text-sm">
          Ende nuk ka produkte. <Link href="/admin/produktet/i-ri" className="font-semibold underline">Shtoni të parin</Link>{" "}
          ose <Link href="/admin/produktet/import" className="font-semibold underline">importoni me CSV</Link>.
        </p>
      )}
      <h2 className="mb-3 mt-8 font-semibold">Porositë në pritje</h2>
      <OrderList orders={(pending.data ?? []) as OrderRow[]} />
    </>
  );
}
