import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { formatDate, orderStatuses, statusColors, type OrderRow } from "@/lib/orders";

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-muted">
      {children}
    </p>
  );
}

export function OrderList({ orders }: { orders: OrderRow[] }) {
  if (!orders.length) return <Empty>Nuk ka porosi.</Empty>;
  return (
    <ul className="space-y-2">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/admin/porosite/${order.id}`}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-2xl border border-line bg-white p-4 text-sm hover:border-primary-strong md:grid-cols-[110px_1fr_160px_170px_100px]"
          >
            <span className="font-semibold">{order.order_number}</span>
            <span className="order-3 md:order-none">
              {order.first_name} {order.last_name}
              <span className="block text-xs text-muted">{order.phone}</span>
            </span>
            <span className="order-4 text-right text-xs text-muted md:order-none md:text-left">
              {order.delivery_method === "delivery"
                ? "Dërgesë"
                : `Tërheqje · ${order.pickup_location === "durres" ? "Durrës" : "Golem"}`}
              <span className="block">{formatDate(order.created_at)}</span>
            </span>
            <span className={`order-2 justify-self-end rounded-full px-3 py-1 text-xs font-medium md:order-none md:justify-self-start ${statusColors[order.status]}`}>
              {orderStatuses[order.status]}
            </span>
            <span className="order-5 col-span-2 font-semibold md:order-none md:col-span-1 md:text-right">
              {formatPrice(order.total)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Pager({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Faqet" className="mt-6 flex items-center justify-center gap-4 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-outline">Para</Link>}
      <span className="text-muted">Faqja {page} nga {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="btn btn-outline">Pas</Link>}
    </nav>
  );
}
