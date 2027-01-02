import { type NextRequest, NextResponse } from "next/server";

import { createStudioAuth } from "@/lib/studio/create-studio-auth";

export async function POST(request: NextRequest) {
  const studio = createStudioAuth(request);
  if (!studio) return new Response(null, { status: 403 });
  const login = await studio.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: studio.origin + "/studio/auth" },
  });
  if (!login.data.url) return new Response(null, { status: 502 });
  const response = NextResponse.redirect(login.data.url, 303);
  return studio.withCookies({ response });
}

export async function GET(request: NextRequest) {
  const studio = createStudioAuth(request);
  const code = request.nextUrl.searchParams.get("code");
  if (!studio || !code) return new Response(null, { status: 400 });
  const result = await studio.auth.exchangeCodeForSession(code);
  if (result.error || !(await studio.getOwner())) {
    return new Response(null, { status: 403 });
  }
  const response = NextResponse.redirect(studio.origin + "/studio", 303);
  return studio.withCookies({ response });
}
