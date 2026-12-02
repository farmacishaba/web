import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseKey, supabaseUrl } from "./env";

/** Klienti për serverin me sesionin e përdoruesit (zbatohet RLS). */
export async function createClient() {
  // Sesioni lexohet vetëm gjatë një kërkese reale (jo në pararenderim).
  await connection();
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components nuk shkruajnë cookies; sesionin e rifreskon proxy.
        }
      },
    },
  });
}
