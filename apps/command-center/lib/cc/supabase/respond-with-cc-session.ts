import { type CookieOptions, createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { isCcOwnerEmail } from "@/lib/cc/auth/is-cc-owner-email";
import { getCcRequestOrigin } from "@/lib/cc/get-cc-request-origin";

type SessionCookie = { name: string; value: string; options: CookieOptions };

export async function respondWithCcSession(request: NextRequest) {
  const refreshed: SessionCookie[] = [];
  const supabase = createServerClient(
    process.env.SUPABASE_DB_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: SessionCookie[]) => {
          cookiesToSet.forEach((cookie) => {
            request.cookies.set(cookie.name, cookie.value);
            refreshed.push(cookie);
          });
        },
      },
    }
  );
  const { data } = await supabase.auth.getUser();
  const isOwner = isCcOwnerEmail(data.user?.email);
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/login" || pathname === "/cc/login";

  const response = (() => {
    if (!isOwner && !isLoginPage) {
      return NextResponse.redirect(
        new URL("/login", getCcRequestOrigin(request))
      );
    }
    if (isOwner && isLoginPage && request.method === "GET") {
      return NextResponse.redirect(new URL("/", getCcRequestOrigin(request)));
    }
    return NextResponse.next({ request: { headers: request.headers } });
  })();
  response.headers.set("Cache-Control", "private, no-store");
  refreshed.forEach((cookie) =>
    response.cookies.set(cookie.name, cookie.value, cookie.options)
  );
  return response;
}
