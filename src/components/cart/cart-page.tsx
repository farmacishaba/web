"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart, useHydrated } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CartLines, useRefreshCart } from "./cart-lines";

export function EmptyCart() {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <ShoppingCart className="mx-auto size-10 text-primary-strong" aria-hidden />
      <p className="mt-4 font-medium">Shporta është bosh</p>
      <Link href="/produkte" className="btn btn-primary mt-5">Shiko produktet</Link>
    </div>
  );
}

export function CartPage({ shippingFee }: { shippingFee: number }) {
  const hydrated = useHydrated();
  const { items, total } = useCart();
  useRefreshCart(hydrated);

  if (!hydrated) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  if (!items.length) return <EmptyCart />;
  const blocked = items.some((item) => item.inStock === false);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <div className="rounded-2xl border border-line px-4">
        <CartLines items={items} />
      </div>
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm">
        <p className="flex justify-between">
          <span>Nëntotali</span>
          <span className="font-semibold">{formatPrice(total)}</span>
        </p>
        <p className="text-muted">
          Dërgesa në adresë: {formatPrice(shippingFee)}. Tërheqja në farmaci: falas.
        </p>
        {blocked ? (
          <button type="button" disabled className="btn btn-primary w-full py-3">
            Hiqni produktet jashtë gjendjes
          </button>
        ) : (
          <Link href="/checkout" className="btn btn-primary w-full py-3">
            Vazhdo te porosia
          </Link>
        )}
        <Link href="/produkte" className="block text-center text-primary-strong hover:underline">
          Vazhdo blerjet
        </Link>
      </div>
    </div>
  );
}
