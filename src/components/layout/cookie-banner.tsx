"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "fs-cookies";
const listeners = new Set<() => void>();
let dismissed = false;

function accepted() {
  try {
    return dismissed || localStorage.getItem(KEY) === "1";
  } catch {
    return dismissed;
  }
}

function accept() {
  dismissed = true;
  try {
    localStorage.setItem(KEY, "1");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function CookieBanner() {
  const hidden = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    accepted,
    () => true,
  );
  if (hidden) return null;

  return (
    <div
      role="region"
      aria-label="Njoftim për cookies"
      className="fixed inset-x-3 bottom-[4.5rem] z-40 mx-auto flex max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-white p-4 text-sm shadow-xl sm:flex-row sm:items-center lg:bottom-4"
    >
      <p className="flex-1">
        Përdorim vetëm cookies të nevojshme për shportën dhe hyrjen në llogari.{" "}
        <Link href="/privatesia" className="text-primary-strong underline">Mëso më shumë</Link>
      </p>
      <button type="button" onClick={accept} className="btn btn-primary shrink-0">
        Në rregull
      </button>
    </div>
  );
}
