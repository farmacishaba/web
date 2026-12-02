import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Rifreskon sesionin dhe mbron faqet private (kontrolli i plotë bëhet në faqe). */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const hasSession = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  const { pathname, search } = request.nextUrl;
  const isPrivate = /^\/(llogaria|admin)(\/|$)/.test(pathname);

  let response = NextResponse.next({ request });
  let signedIn = false;

  if (url && key && hasSession) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          for (const { name, value } of cookies) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookies) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    signedIn = !!data.user;
  }

  if (isPrivate && !signedIn) {
    const login = new URL("/hyr", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/llogaria/:path*", "/admin/:path*", "/checkout", "/ndrysho-fjalekalimin"],
};
