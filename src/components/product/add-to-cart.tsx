"use client";

import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { addToCart } from "@/lib/cart";
import type { ProductCardData } from "@/lib/types";

function useAdded() {
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1800);
    return () => clearTimeout(timer);
  }, [added]);
  return [added > 0, () => setAdded((n) => n + 1)] as const;
}

export function AddToCartButton({
  product,
  quantity = 1,
  className = "",
}: {
  product: ProductCardData;
  quantity?: number;
  className?: string;
}) {
  const [added, markAdded] = useAdded();

  if (!product.inStock) {
    return (
      <button type="button" disabled className={`btn btn-primary ${className}`}>
        Jashtë gjendjes
      </button>
    );
  }

  const Icon = added ? Check : ShoppingCart;
  return (
    <button
      type="button"
      onClick={() => {
        addToCart(product, quantity);
        markAdded();
      }}
      className={`btn btn-primary ${className}`}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span aria-live="polite">{added ? "U shtua" : "Shto në shportë"}</span>
    </button>
  );
}

export function QuantityAndAdd({ product }: { product: ProductCardData }) {
  const [quantity, setQuantity] = useState(1);
  const step = (delta: number) => setQuantity((q) => Math.min(99, Math.max(1, q + delta)));

  return (
    <div className="flex flex-wrap items-center gap-3">
      {product.inStock && (
        <div className="flex items-center rounded-full border border-line">
          <button type="button" onClick={() => step(-1)} disabled={quantity <= 1} aria-label="Pakëso sasinë" className="p-3 disabled:opacity-30">
            <Minus className="size-4" aria-hidden />
          </button>
          <output aria-label="Sasia" className="w-8 text-center text-sm font-semibold">
            {quantity}
          </output>
          <button type="button" onClick={() => step(1)} disabled={quantity >= 99} aria-label="Shto sasinë" className="p-3 disabled:opacity-30">
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      )}
      <AddToCartButton product={product} quantity={quantity} className="min-w-52 flex-1 py-3 sm:flex-none" />
    </div>
  );
}
