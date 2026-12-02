"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export function CartLink({ showTotal }: { showTotal?: boolean }) {
  const { count, total } = useCart();

  return (
    <Link
      href="/shporta"
      aria-label={`Shporta: ${count} artikuj, ${formatPrice(total)}`}
      className="flex items-center gap-3 p-2"
    >
      <span className="relative">
        <ShoppingCart className="size-6" aria-hidden />
        <span className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-on-primary">
          {count}
        </span>
      </span>
      {showTotal && <span className="text-sm font-semibold">{formatPrice(total)}</span>}
    </Link>
  );
}
