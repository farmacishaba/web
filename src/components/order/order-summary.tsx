import { fullAddress, type PharmacyLocation } from "@/config/business";
import { formatPrice } from "@/lib/format";
import { describeHours } from "@/lib/hours";
import type { Order } from "@/lib/orders";

export function OrderSummary({
  order,
  locations,
}: {
  order: Order;
  locations: PharmacyLocation[];
}) {
  const pickup = locations.find((l) => l.id === order.pickup_location);
  return (
    <div className="grid gap-4 text-sm md:grid-cols-[1fr_320px]">
      <div className="rounded-2xl border border-line p-5">
        <h2 className="mb-3 font-semibold">Produktet</h2>
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2.5">
              <span>
                {item.quantity} × {item.product_name}
                <span className="block text-xs text-muted">
                  {[item.brand_name, `${formatPrice(item.unit_price)} secila`].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="shrink-0 font-medium">{formatPrice(item.line_total)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line pt-3">
          <Row label="Nëntotali" value={formatPrice(order.subtotal)} />
          <Row label="Transporti" value={formatPrice(order.shipping_fee)} />
          <Row label="Totali" value={formatPrice(order.total)} strong />
        </dl>
      </div>

      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5">
        <div>
          <h2 className="font-semibold">Klienti</h2>
          <p>{order.first_name} {order.last_name}</p>
          <p>{order.phone}</p>
          {order.email && <p className="break-all">{order.email}</p>}
        </div>
        <div>
          <h2 className="font-semibold">
            {order.delivery_method === "delivery" ? "Dërgesë në adresë" : "Tërheqje në farmaci"}
          </h2>
          {order.delivery_method === "delivery" ? (
            <>
              <p>{order.street}, {order.city}</p>
              {order.courier_note && <p className="text-muted">Shënim: {order.courier_note}</p>}
            </>
          ) : (
            pickup && (
              <>
                <p>{pickup.name}</p>
                <p className="text-muted">{fullAddress(pickup)}</p>
                {describeHours(pickup).map((line) => (
                  <p key={line} className="text-muted">{line}</p>
                ))}
              </>
            )
          )}
        </div>
        <div>
          <h2 className="font-semibold">Pagesa</h2>
          <p>{order.delivery_method === "delivery" ? "Cash në dorëzim" : "Cash në farmaci"}</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "pt-1 text-base font-bold" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
