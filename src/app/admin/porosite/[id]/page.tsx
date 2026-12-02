import { Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { PageHeader } from "@/components/admin/ui";
import { OrderSummary } from "@/components/order/order-summary";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { business } from "@/config/business";
import { requireAdmin } from "@/lib/auth";
import {
  formatDate, orderStatuses, statusColors, statusFlow, type Order,
} from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { setOrderStatus } from "../../actions/orders";

export default async function OrderPage({ params }: PageProps<"/admin/porosite/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [order, items, settings] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_items").select("*").eq("order_id", id).order("product_name"),
    getSettings(),
  ]);
  if (!order.data) notFound();
  const full = { ...order.data, items: items.data ?? [] } as Order;
  const flow = statusFlow[full.delivery_method];
  const next = full.status === "cancelled" ? undefined : flow[flow.indexOf(full.status) + 1];

  return (
    <>
      <Link href="/admin/porosite" className="text-sm text-primary-strong hover:underline print:hidden">← Porositë</Link>
      <p className="hidden text-lg font-bold print:block">{business.name}</p>
      <PageHeader title={`Porosia ${full.order_number}`}>
        <a href={`tel:${full.phone}`} className="btn btn-primary print:hidden">
          <Phone className="size-4" aria-hidden />
          Telefono klientin
        </a>
        <span className="print:hidden">
          <PrintButton />
        </span>
      </PageHeader>
      <p className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[full.status]}`}>
          {orderStatuses[full.status]}
        </span>
        <span className="text-muted">{formatDate(full.created_at)}</span>
      </p>

      <div className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4 print:hidden">
        {next && next !== "cancelled" && (
          <StatusForm order={full} status={next}>
            <button type="submit" className="btn btn-primary">Kalo në: {orderStatuses[next]}</button>
          </StatusForm>
        )}
        <form action={setOrderStatus} className="flex items-end gap-2">
          <input type="hidden" name="id" value={full.id} />
          <input type="hidden" name="method" value={full.delivery_method} />
          <label className="text-xs font-medium">
            Ndrysho statusin
            <select key={full.status} name="status" defaultValue={full.status} className="field mt-1">
              {flow.map((status) => (
                <option key={status} value={status}>{orderStatuses[status]}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-outline">Ruaj</button>
        </form>
        {full.status !== "cancelled" && (
          <StatusForm order={full} status="cancelled">
            <ConfirmButton message={`Ta anuloj porosinë ${full.order_number}?`} className="btn text-red-700 hover:bg-red-50">
              Anulo porosinë
            </ConfirmButton>
          </StatusForm>
        )}
      </div>

      <OrderSummary order={full} locations={settings.locations} />
    </>
  );
}

function StatusForm({ order, status, children }: { order: Order; status: string; children: React.ReactNode }) {
  return (
    <form action={setOrderStatus}>
      <input type="hidden" name="id" value={order.id} />
      <input type="hidden" name="method" value={order.delivery_method} />
      <input type="hidden" name="status" value={status} />
      {children}
    </form>
  );
}
