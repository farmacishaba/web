import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { OrderList, Pager, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { first, pageHref } from "@/lib/listing";
import { orderStatuses, type OrderRow } from "@/lib/orders";

export const metadata: Metadata = { title: "Porositë" };

const PAGE = 30;
const pendingStatuses = ["new", "confirmed", "shipping", "ready_for_pickup"];

/** Fillimi i ditës në Shqipëri si çast UTC. */
function dayStart(day: string) {
  const noon = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(noon.getTime())) return null;
  const offset =
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Tirane", timeZoneName: "longOffset" })
      .formatToParts(noon)
      .find((p) => p.type === "timeZoneName")!
      .value.replace("GMT", "") || "+00:00";
  return new Date(`${day}T00:00:00${offset}`);
}

export default async function OrdersPage({ searchParams }: PageProps<"/admin/porosite">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const status = first(params.statusi) ?? "";
  const method = first(params.menyra) ?? "";
  const pickup = first(params.pika) ?? "";
  const date = first(params.data) ?? "";
  const page = Math.max(1, Number(first(params.faqe)) || 1);

  let query = supabase.from("orders").select("*", { count: "exact" });
  if (status === "pritje") query = query.in("status", pendingStatuses);
  else if (status in orderStatuses) query = query.eq("status", status);
  if (method === "delivery" || method === "pickup") query = query.eq("delivery_method", method);
  if (pickup === "durres" || pickup === "golem") query = query.eq("pickup_location", pickup);
  const start = /^\d{4}-\d{2}-\d{2}$/.test(date) ? dayStart(date) : null;
  if (start) {
    query = query
      .gte("created_at", start.toISOString())
      .lt("created_at", new Date(start.getTime() + 86_400_000).toISOString());
  }
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);

  return (
    <>
      <PageHeader title="Porositë" />
      <Form key={JSON.stringify(params)} action="/admin/porosite" className="mb-5 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-4 md:grid-cols-5">
        <Select label="Statusi" name="statusi" value={status} options={[["pritje", "Në pritje"], ...Object.entries(orderStatuses)]} />
        <Select label="Mënyra" name="menyra" value={method} options={[["delivery", "Dërgesë"], ["pickup", "Tërheqje"]]} />
        <Select label="Pika" name="pika" value={pickup} options={[["durres", "Durrës"], ["golem", "Golem"]]} />
        <label className="text-xs font-medium">
          Data
          <input type="date" name="data" defaultValue={date} className="field mt-1" />
        </label>
        <div className="col-span-2 flex items-end gap-3 md:col-span-1">
          <button type="submit" className="btn btn-primary">Filtro</button>
          <Link href="/admin/porosite" className="py-2 text-sm text-primary-strong hover:underline">Pastro</Link>
        </div>
      </Form>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error.message}</p>}
      <p className="mb-3 text-sm text-muted">{count ?? 0} porosi</p>
      <OrderList orders={(data ?? []) as OrderRow[]} />
      <Pager page={page} pages={Math.ceil((count ?? 0) / PAGE)} href={(p) => pageHref("/admin/porosite", params, p)} />
    </>
  );
}

function Select({ label, name, value, options }: { label: string; name: string; value: string; options: string[][] }) {
  return (
    <label className="text-xs font-medium">
      {label}
      <select name={name} defaultValue={value} className="field mt-1">
        <option value="">Të gjitha</option>
        {options.map(([key, text]) => (
          <option key={key} value={key}>{text}</option>
        ))}
      </select>
    </label>
  );
}
