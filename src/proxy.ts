import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicSupabaseEnv } from "@/lib/supabase/env";
import { supabaseFetch } from "@/lib/supabase/fetch";

/**
 * Runs for /admin, /account and /reset-password. It keeps the Supabase session fresh (pages cannot write cookies) and tells
 * search engines and caches to stay away. It does not decide who may enter: every page and action does that.
 */
export async function proxy(request: NextRequest) {
  const mark = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  };
  let response = mark(NextResponse.next({ request }));
  const env = publicSupabaseEnv();
  if (!env) return response;

  const supabase = createServerClient(env.url, env.key, {
    global: { fetch: supabaseFetch },
    db: { retry: false }, // the one retry lives in supabaseFetch
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = mark(NextResponse.next({ request }));
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ["/admin/:path*", "/account/:path*", "/reset-password"] };
