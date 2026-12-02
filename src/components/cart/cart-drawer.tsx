"use client";

import Link from "next/link";
import { closeCartDrawer, useCart, useCartDrawer } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { Drawer } from "../ui/drawer";
import { CartLines, useRefreshCart } from "./cart-lines";

export function CartDrawer() {
  const open = useCartDrawer();
  const { items, total } = useCart();
  useRefreshCart(open);

  return (
    <Drawer open={open} onClose={closeCartDrawer} title="Shporta" side="right">
      {open && (
        <div className="flex min-h-full flex-col">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">Shporta është bosh.</p>
          ) : (
            <div className="flex-1 px-4">
              <CartLines items={items} onNavigate={closeCartDrawer} />
            </div>
          )}
          <div className="sticky bottom-0 space-y-3 border-t border-line bg-white p-4">
            <p className="flex justify-between font-semibold">
              <span>Nëntotali</span>
              <span>{formatPrice(total)}</span>
            </p>
            {items.length > 0 && (
              <Link href="/checkout" onClick={closeCartDrawer} className="btn btn-primary w-full py-3">
                Vazhdo te porosia
              </Link>
            )}
            <Link href="/shporta" onClick={closeCartDrawer} className="btn btn-outline w-full">
              Shiko shportën
            </Link>
          </div>
        </div>
      )}
    </Drawer>
  );
}
