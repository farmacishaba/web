// Statuset e porosive dhe tipet e përbashkëta.

export const orderStatuses = {
  new: "E re",
  confirmed: "E konfirmuar",
  shipping: "Në dërgim",
  ready_for_pickup: "Gati për tërheqje",
  delivered: "E dorëzuar",
  picked_up: "E tërhequr",
  cancelled: "E anuluar",
} as const;

export type OrderStatus = keyof typeof orderStatuses;
export type DeliveryMethod = "delivery" | "pickup";

export const statusColors: Record<OrderStatus, string> = {
  new: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  shipping: "bg-violet-100 text-violet-900",
  ready_for_pickup: "bg-violet-100 text-violet-900",
  delivered: "bg-secondary-light text-accent",
  picked_up: "bg-secondary-light text-accent",
  cancelled: "bg-red-50 text-red-800",
};

/** Rrjedha normale e statuseve sipas mënyrës së marrjes. */
export const statusFlow: Record<DeliveryMethod, OrderStatus[]> = {
  delivery: ["new", "confirmed", "shipping", "delivered", "cancelled"],
  pickup: ["new", "confirmed", "ready_for_pickup", "picked_up", "cancelled"],
};

export type OrderRow = {
  id: string;
  order_number: string;
  user_id: string | null;
  status: OrderStatus;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  delivery_method: DeliveryMethod;
  pickup_location: "durres" | "golem" | null;
  city: string | null;
  street: string | null;
  courier_note: string | null;
  subtotal: number;
  shipping_fee: number;
  total: number;
  created_at: string;
};

export type OrderItemRow = {
  id: string;
  product_id: string | null;
  product_name: string;
  brand_name: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type Order = OrderRow & { items: OrderItemRow[] };

export function formatDate(value: string, withTime = true) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Tirane",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  }).format(new Date(value));
}
