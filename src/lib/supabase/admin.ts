import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Klienti me çelësin sekret: ANASHKALON RLS. Vetëm në server, për veprime si
 * krijimi i porosive nga vizitorë pa llogari.
 */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) {
    throw new Error("Mungon variabla e mjedisit SUPABASE_SECRET_KEY.");
  }
  return createClient(supabaseUrl(), secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
