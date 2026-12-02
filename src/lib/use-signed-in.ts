"use client";

import { useSyncExternalStore } from "react";

// Vetëm për pamjen: ekzistenca e cookie-t të sesionit. Siguria kontrollohet
// gjithmonë në server.
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

const hasSessionCookie = () =>
  /(^|;\s*)sb-[^=]*-auth-token(\.\d+)?=/.test(document.cookie);

export function useSignedIn() {
  return useSyncExternalStore(subscribe, hasSessionCookie, () => false);
}
