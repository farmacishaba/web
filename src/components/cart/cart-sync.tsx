"use client";

import { useEffect } from "react";
import { getCart, setCart, subscribeCart, type CartItem } from "@/lib/cart";
import { useSignedIn } from "@/lib/use-signed-in";

/** Cili përdorues e zotëron shportën e ruajtur në këtë shfletues. */
const OWNER = "fs-shporta-pronari";

/**
 * Për klientin e loguar mban shportën njësoj në çdo pajisje. Herën e parë
 * pas hyrjes ose regjistrimit shporta e vizitorit bashkohet me atë të llogarisë.
 */
export function CartSync() {
  const signedIn = useSignedIn();

  useEffect(() => {
    let stopped = false;
    let unsubscribe = () => {};

    if (!signedIn) {
      // Pas daljes, shporta e llogarisë nuk mbetet në pajisje.
      try {
        if (localStorage.getItem(OWNER)) {
          localStorage.removeItem(OWNER);
          setCart([]);
        }
      } catch {}
      return;
    }

    async function start() {
      // Biblioteka ngarkohet vetëm për përdoruesit e loguar.
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getSession();
      const userId = auth.session?.user.id;
      if (!userId || stopped) return;

      const { data, error } = await supabase
        .from("cart_items")
        .select("product_id, quantity")
        .eq("user_id", userId);
      if (error || stopped) return;
      const saved = new Map<string, number>(
        data.map((row) => [row.product_id as string, row.quantity as number]),
      );

      const missing = [...saved.keys()].filter(
        (id) => !getCart().some((item) => item.id === id),
      );
      const details = new Map<string, Omit<CartItem, "quantity">>();
      if (missing.length) {
        const response = await fetch(`/api/shporta?ids=${missing.join(",")}`);
        if (response.ok) {
          for (const p of await response.json()) {
            details.set(p.id, { brandName: null, ...p });
          }
        }
      }
      if (stopped) return;

      let owner: string | null = null;
      try {
        owner = localStorage.getItem(OWNER);
        localStorage.setItem(OWNER, userId);
      } catch {}

      const local = new Map(getCart().map((item) => [item.id, item]));
      const merged: CartItem[] = [];
      if (owner !== userId) {
        // Bashkimi: të dyja shportat, me sasinë më të madhe.
        for (const item of local.values()) {
          merged.push({ ...item, quantity: Math.max(item.quantity, saved.get(item.id) ?? 0) });
        }
        for (const [id, quantity] of saved) {
          const info = details.get(id);
          if (!local.has(id) && info) merged.push({ ...info, quantity });
        }
      } else {
        // I njëjti përdorues: vlen shporta e ruajtur në llogari.
        for (const [id, quantity] of saved) {
          const info = local.get(id) ?? details.get(id);
          if (info) merged.push({ ...info, quantity });
        }
      }

      let known = saved;
      async function push() {
        const items = getCart();
        const next = new Map(items.map((i) => [i.id, i.quantity]));
        const changed = items.filter((i) => known.get(i.id) !== i.quantity);
        const removed = [...known.keys()].filter((id) => !next.has(id));
        known = next;
        if (changed.length) {
          await supabase.from("cart_items").upsert(
            changed.map((i) => ({ user_id: userId, product_id: i.id, quantity: i.quantity })),
          );
        }
        if (removed.length) {
          await supabase
            .from("cart_items")
            .delete()
            .eq("user_id", userId!)
            .in("product_id", removed);
        }
      }

      let queue = Promise.resolve();
      unsubscribe = subscribeCart(() => {
        queue = queue.then(push).catch(() => {});
      });
      setCart(merged);
    }

    start().catch(() => {});

    return () => {
      stopped = true;
      unsubscribe();
    };
  }, [signedIn]);

  return null;
}
