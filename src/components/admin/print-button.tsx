"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-outline bg-white">
      <Printer className="size-4" aria-hidden />
      Printo porosinë
    </button>
  );
}
