import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatDate, orderStatuses, statusColors, type OrderRow } from "@/lib/orders";

export default async function OrdersPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  const orders = (data ?? []) as OrderRow[];

  if (!orders.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
        <p className="font-medium">Ende nuk keni porosi.</p>
        <Link href="/produkte" className="btn btn-primary mt-5">Shiko produktet</Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/llogaria/porosite/${order.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4 hover:border-primary-strong">
            <span>
              <span className="font-semibold">{order.order_number}</span>
              <span className="block text-xs text-muted">{formatDate(order.created_at)}</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[order.status]}`}>
              {orderStatuses[order.status]}
            </span>
            <span className="font-semibold">{formatPrice(order.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
