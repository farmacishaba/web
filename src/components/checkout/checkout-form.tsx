"use client";

import { Store, Truck } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { placeOrder } from "@/app/(shop)/checkout/actions";
import { fullAddress, type PharmacyLocation } from "@/config/business";
import { useCart, useHydrated } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { describeHours } from "@/lib/hours";
import type { DeliveryMethod } from "@/lib/orders";
import { EmptyCart } from "../cart/cart-page";
import { useRefreshCart } from "../cart/cart-lines";
import { Input, Message, Submit, Textarea } from "../ui/form";

export type CheckoutDefaults = Partial<
  Record<"firstName" | "lastName" | "phone" | "email" | "city" | "street" | "note", string>
>;

type Props = {
  shippingFee: number;
  locations: PharmacyLocation[];
  defaults: CheckoutDefaults;
  addresses: (CheckoutDefaults & { id: string; label: string })[];
  loggedIn: boolean;
};

export function CheckoutForm({ shippingFee, locations, defaults, addresses, loggedIn }: Props) {
  const hydrated = useHydrated();
  const { items, total } = useCart();
  const [state, action, pending] = useActionState(placeOrder, {});
  const [method, setMethod] = useState<DeliveryMethod>("delivery");
  const [pickup, setPickup] = useState("");
  const [address, setAddress] = useState(addresses[0]?.id ?? "");
  useRefreshCart(hydrated);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface" />;
  if (!items.length) return <EmptyCart />;

  const fee = method === "delivery" ? shippingFee : 0;
  const blocked = items.some((item) => item.inStock === false);
  const selected = { ...defaults, ...addresses.find((a) => a.id === address) };
  const value = (name: keyof CheckoutDefaults) => state.values?.[name] ?? selected[name] ?? "";
  const errors = state.errors ?? {};

  // Dërgimi me `onSubmit` e mban formularin të plotësuar kur serveri kthen gabim.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {!loggedIn && (
          <p className="rounded-xl bg-primary-light px-4 py-3 text-sm">
            Keni llogari?{" "}
            <Link href="/hyr?next=/checkout" className="font-semibold text-primary-strong underline">Hyni</Link>{" "}
            për t&apos;i plotësuar të dhënat automatikisht. Mund të porosisni edhe pa llogari.
          </p>
        )}

        <Step number={1} title="Të dhënat">
          {addresses.length > 0 && (
            <label className="mb-4 block text-sm font-medium">
              Adresa e ruajtur
              <select className="field mt-1" value={address} onChange={(e) => setAddress(e.target.value)}>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
                <option value="">Adresë tjetër</option>
              </select>
            </label>
          )}
          <div key={address} className="grid gap-4 sm:grid-cols-2">
            <Input label="Emri" name="firstName" required autoComplete="given-name" maxLength={60} defaultValue={value("firstName")} error={errors.firstName} />
            <Input label="Mbiemri" name="lastName" required autoComplete="family-name" maxLength={60} defaultValue={value("lastName")} error={errors.lastName} />
            <Input label="Telefoni" name="phone" type="tel" required autoComplete="tel" placeholder="069 123 4567" defaultValue={value("phone")} error={errors.phone} />
            <Input label="Email (opsional)" name="email" type="email" autoComplete="email" defaultValue={value("email")} error={errors.email} hint="Për të marrë konfirmimin e porosisë." />
          </div>
        </Step>

        <Step number={2} title="Mënyra e marrjes">
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Mënyra e marrjes</legend>
            <Choice name="method" value="delivery" checked={method === "delivery"} onChange={() => setMethod("delivery")}>
              <Truck className="size-5 text-primary-strong" aria-hidden />
              <span className="font-semibold">Dërgesë në adresë</span>
              <span className="text-muted">{formatPrice(shippingFee)}</span>
            </Choice>
            <Choice name="method" value="pickup" checked={method === "pickup"} onChange={() => setMethod("pickup")}>
              <Store className="size-5 text-primary-strong" aria-hidden />
              <span className="font-semibold">Tërheqje në farmaci</span>
              <span className="text-muted">Falas</span>
            </Choice>
          </fieldset>

          {method === "delivery" ? (
            <div key={address} className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Qyteti" name="city" required autoComplete="address-level2" maxLength={80} defaultValue={value("city")} error={errors.city} />
              <Input label="Adresa" name="street" required autoComplete="street-address" maxLength={200} defaultValue={value("street")} error={errors.street} />
              <Textarea label="Shënim për korrierin (opsional)" name="note" rows={2} maxLength={500} defaultValue={value("note")} className="sm:col-span-2" />
            </div>
          ) : (
            <fieldset className="mt-4 grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-medium">Zgjidhni farmacinë</legend>
              {locations.map((location) => (
                <Choice key={location.id} name="pickup" value={location.id} checked={pickup === location.id} onChange={() => setPickup(location.id)}>
                  <span className="font-semibold">{location.city}</span>
                  <span className="text-muted">{fullAddress(location)}</span>
                  {describeHours(location).map((line) => (
                    <span key={line} className="text-xs text-muted">{line}</span>
                  ))}
                </Choice>
              ))}
              {errors.pickup && <p className="text-xs text-red-700">{errors.pickup}</p>}
            </fieldset>
          )}
        </Step>

        <Step number={3} title="Pagesa">
          <p className="rounded-xl border-2 border-primary-strong bg-primary-light px-4 py-3 text-sm font-semibold">
            {method === "delivery" ? "Cash në dorëzim" : "Cash në farmaci"}
          </p>
        </Step>
      </div>

      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 text-sm lg:sticky lg:top-4">
        <h2 className="text-lg font-semibold">Përmbledhja</h2>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span className={item.inStock === false ? "text-red-700" : ""}>
                {item.quantity} × {item.name}
                {item.inStock === false && " (jashtë gjendjes)"}
              </span>
              <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line pt-3">
          <Total label="Nëntotali" value={formatPrice(total)} />
          <Total label="Transporti" value={formatPrice(fee)} />
          <Total label="Totali" value={formatPrice(total + fee)} strong />
        </dl>

        <input type="hidden" name="items" value={JSON.stringify(items.map(({ id, quantity }) => ({ id, quantity })))} />
        <input type="hidden" name="expectedTotal" value={total + fee} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

        <Message state={state} />
        {blocked ? (
          <Link href="/shporta" className="btn btn-outline w-full">Rregulloni shportën</Link>
        ) : (
          <Submit pending={pending} className="w-full py-3">Dërgo porosinë</Submit>
        )}
        <p className="text-xs text-muted">
          Duke dërguar porosinë pranoni{" "}
          <Link href="/kushtet" className="underline">kushtet</Link> dhe{" "}
          <Link href="/privatesia" className="underline">politikën e privatësisë</Link>.
        </p>
      </div>
    </form>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-5">
      <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold">
        <span className="grid size-7 place-items-center rounded-full bg-primary text-sm text-on-primary">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Choice({ children, ...props }: React.ComponentProps<"input">) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-xl border-2 border-line p-4 text-sm has-[:checked]:border-primary-strong has-[:checked]:bg-primary-light">
      <input type="radio" {...props} className="mt-1 size-4 shrink-0 accent-primary-strong" />
      <span className="flex flex-col gap-0.5">{children}</span>
    </label>
  );
}

function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "pt-1 text-base font-bold" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
