import "server-only";

import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";

export function createStudioAuth(request: NextRequest) {
  const origin = process.env.PORTFOLIO_STUDIO_ORIGIN;
  const ownerId = process.env.PORTFOLIO_OWNER_ID;
  const url = process.env.PORTFOLIO_SUPABASE_URL;
  const key = process.env.PORTFOLIO_SUPABASE_PUBLISHABLE_KEY;
  if (!ownerId || !url || !key) return;

  const protocol = request.nextUrl.protocol;
  const secure = protocol === "https:";
  if (
    origin !== `${protocol}//${request.headers.get("host")}` ||
    (!secure && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) ||
    (request.method !== "GET" && request.headers.get("origin") !== origin)
  )
    return;

  const uncachedFetch: typeof fetch = (input, init) =>
    fetch(input, { ...init, cache: "no-store" });
  const pending: Parameters<SetAllCookies>[0] = [];
  const client = createServerClient(url, key, {
    cookieOptions: {
      name: secure ? "__Host-portfolio-studio" : "portfolio-studio",
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies: typeof pending) {
        pending.push(...cookies);
      },
    },
    global: { fetch: uncachedFetch },
  });

  async function getOwner() {
    const result = await client.auth.getUser();
    if (result.data.user?.id === ownerId) return result.data.user;
  }

  function withCookies(options: { response: NextResponse; clear?: boolean }) {
    const save = !options.clear && options.response.status < 400;
    for (const cookie of pending) {
      if (save || cookie.options.maxAge === 0) {
        options.response.cookies.set(cookie.name, cookie.value, cookie.options);
      }
    }
    return options.response;
  }

  return { origin, auth: client.auth, getOwner, withCookies };
}
