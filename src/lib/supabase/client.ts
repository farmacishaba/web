import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Klienti për komponentët e shfletuesit. */
export function createClient() {
  return createBrowserClient(supabaseUrl(), supabaseKey());
}
