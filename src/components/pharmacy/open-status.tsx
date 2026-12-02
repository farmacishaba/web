"use client";

import { useSyncExternalStore } from "react";
import type { PharmacyLocation } from "@/config/business";
import { openState } from "@/lib/hours";

// Ora aktuale, e rifreskuar çdo minutë. Në server është `null`, që faqja e
// ruajtur në cache të mos tregojë status të vjetër.
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

export function OpenStatus({
  location,
}: {
  location: Pick<PharmacyLocation, "hours" | "summer">;
}) {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  if (minute === null) return <span className="inline-block h-6" />;

  const state = openState(location, new Date(minute * 60_000));
  if (state.status === "unknown") return null;
  const open = state.status === "open";

  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ${
        open ? "bg-secondary-light text-accent" : "bg-red-50 text-red-700"
      }`}
    >
      <span className={`size-1.5 rounded-full ${open ? "bg-accent" : "bg-red-600"}`} aria-hidden />
      {open
        ? `Hapur tani · deri në ${state.closesAt}`
        : state.opensAt
          ? `Mbyllur · hapet në ${state.opensAt}`
          : "Mbyllur"}
    </span>
  );
}
