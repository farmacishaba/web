"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { getCart, removeFromCart, setCart, setQuantity, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { ProductPlaceholder } from "../product/product-image";

/** Rifreskon çmimet dhe gjendjen nga databaza kur hapet shporta. */
export function useRefreshCart(enabled = true) {
  useEffect(() => {
    const ids = getCart().map((item) => item.id);
    if (!enabled || !ids.length) return;
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(`/api/shporta?ids=${ids.join(",")}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const fresh: (Partial<CartItem> & { id: string })[] = await response.json();
        const byId = new Map(fresh.map((p) => [p.id, p]));
        // Produktet që s'ekzistojnë më shënohen si jashtë gjendjes.
        setCart(
          getCart().map((item) => ({
            ...item,
            ...(byId.get(item.id) ?? (ids.includes(item.id) ? { inStock: false } : {})),
          })),
        );
      } catch {
        // Pa internet: mbeten vlerat e ruajtura; serveri i verifikon në fund.
      }
    })();
    return () => controller.abort();
  }, [enabled]);
}

export function CartLines({ items, onNavigate }: { items: CartItem[]; onNavigate?: () => void }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 py-4">
          <Link href={`/produkt/${item.slug}`} onClick={onNavigate} tabIndex={-1} aria-hidden className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-line">
            {item.image ? (
              <Image src={item.image} alt="" fill sizes="80px" className="object-contain" />
            ) : (
              <ProductPlaceholder />
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/produkt/${item.slug}`} onClick={onNavigate} className="line-clamp-2 text-sm font-medium hover:text-primary-strong">
              {item.name}
            </Link>
            <p className="mt-0.5 text-xs text-muted">{formatPrice(item.price)} secila</p>
            {item.inStock === false && (
              <p className="mt-1 text-xs font-medium text-red-700">
                Jashtë gjendjes. Hiqeni për të vazhduar.
              </p>
            )}
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center rounded-full border border-line">
                <button type="button" onClick={() => setQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Pakëso: ${item.name}`} className="p-2 disabled:opacity-30">
                  <Minus className="size-3.5" aria-hidden />
                </button>
                <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                <button type="button" onClick={() => setQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= 99} aria-label={`Shto: ${item.name}`} className="p-2 disabled:opacity-30">
                  <Plus className="size-3.5" aria-hidden />
                </button>
              </div>
              <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
              <button type="button" onClick={() => removeFromCart(item.id)} aria-label={`Hiq nga shporta: ${item.name}`} className="p-2 text-muted hover:text-red-700">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
