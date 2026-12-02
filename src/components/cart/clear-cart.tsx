"use client";

import { useEffect } from "react";
import { setCart } from "@/lib/cart";

/** Zbraz shportën një herë për çdo porosi të kryer. */
export function ClearCart({ orderId }: { orderId: string }) {
  useEffect(() => {
    try {
      if (localStorage.getItem("fs-porosia-fundit") === orderId) return;
      localStorage.setItem("fs-porosia-fundit", orderId);
    } catch {
      // Pa localStorage shporta pastrohet gjithsesi.
    }
    setCart([]);
  }, [orderId]);
  return null;
}
