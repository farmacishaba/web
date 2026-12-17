import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/cart/clear-cart";
import { OrderSummary } from "@/components/order/order-summary";
import { getOrder, ORDER_COOKIE } from "@/lib/order-data";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Porosia u krye", robots: { index: false } };

export default function ConfirmationPage() {
  return (
    <div className="container-page py-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <Confirmation />
      </Suspense>
    </div>
  );
}

async function Confirmation() {
  const id = (await cookies()).get(ORDER_COOKIE)?.value;
  const order = id && /^[0-9a-f-]{36}$/i.test(id) ? await getOrder(id) : null;

  if (!order) {
    return (
      <div className="py-12 text-center">
        <h1 className="text-2xl font-bold">Nuk ka porosi për t&apos;u shfaqur</h1>
        <Link href="/" className="btn btn-primary mt-6">Kthehu në Faqen Kryesore</Link>
      </div>
    );
  }
  const { locations } = await getSettings();

  return (
    <>
      <ClearCart orderId={order.id} />
      <div className="mb-8 text-center">
        <CircleCheck className="mx-auto size-14 text-accent" aria-hidden />
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Faleminderit për porosinë!</h1>
        <p className="mt-2">
          Numri i porosisë: <strong className="text-primary-strong">{order.order_number}</strong>
        </p>
        <p className="mx-auto mt-2 max-w-lg text-muted">
          Do t&apos;ju telefonojmë në {order.phone} për ta konfirmuar porosinë.
          {order.email && " Përmbledhja dërgohet edhe në email-in tuaj."}
        </p>
      </div>
      <OrderSummary order={order} locations={locations} />
      <p className="mt-8 text-center">
        <Link href="/produkte" className="btn btn-outline">Vazhdo blerjet</Link>
      </p>
    </>
  );
}
