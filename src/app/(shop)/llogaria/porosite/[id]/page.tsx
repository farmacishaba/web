import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/order/order-summary";
import { requireUser } from "@/lib/auth";
import { formatDate, orderStatuses, statusColors, type Order } from "@/lib/orders";
import { getSettings } from "@/lib/settings";

export default async function OrderPage({ params }: PageProps<"/llogaria/porosite/[id]">) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [order, items, settings] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("order_items").select("*").eq("order_id", id).order("product_name"),
    getSettings(),
  ]);
  if (!order.data) notFound();
  const full = { ...order.data, items: items.data ?? [] } as Order;

  return (
    <div>
      <Link href="/llogaria" className="text-sm text-primary-strong hover:underline">← Të gjitha porositë</Link>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">Porosia {full.order_number}</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[full.status]}`}>
          {orderStatuses[full.status]}
        </span>
        <span className="text-sm text-muted">{formatDate(full.created_at)}</span>
      </div>
      <OrderSummary order={full} locations={settings.locations} />
    </div>
  );
}
