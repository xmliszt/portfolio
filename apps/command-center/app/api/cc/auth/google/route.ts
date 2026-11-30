import { type NextRequest, NextResponse } from "next/server";

import { getCcAuthOrigin } from "@/lib/cc/auth/get-cc-auth-origin";
import { isCcOwnerEmail } from "@/lib/cc/auth/is-cc-owner-email";
import { createCcAuthClient } from "@/lib/cc/supabase/create-cc-auth-client";

const CALLBACK_PATH = "/api/cc/auth/google";

function redirectTo(url: URL | string) {
  const response = NextResponse.redirect(url, 303);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function POST(request: NextRequest) {
  const origin = getCcAuthOrigin(request);
  if (!origin || request.headers.get("origin") !== origin) {
    return new Response("Forbidden", { status: 403 });
  }

  const supabase = await createCcAuthClient();
  const result = await supabase?.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: new URL(CALLBACK_PATH, origin).href },
  });
  const url = result?.data.url;
  return redirectTo(url ?? new URL("/login?error=google", origin));
}

export async function GET(request: NextRequest) {
  const origin = getCcAuthOrigin(request);
  if (!origin) return new Response("Forbidden", { status: 403 });

  const failure = new URL("/login?error=google", origin);
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return redirectTo(failure);

  const success = redirectTo(new URL("/", origin));
  const supabase = await createCcAuthClient({
    setSessionCookies(cookiesToSet) {
      for (const cookie of cookiesToSet) {
        success.cookies.set(cookie.name, cookie.value, cookie.options);
      }
    },
  });
  if (!supabase) return redirectTo(failure);
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  const owner = data.user;
  if (
    !error &&
    owner?.email_confirmed_at &&
    isCcOwnerEmail(owner.email) &&
    owner.app_metadata.cc_storage_owner === true
  ) {
    return success;
  }
  return redirectTo(failure);
}
