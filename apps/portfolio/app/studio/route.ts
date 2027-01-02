import { type NextRequest, NextResponse } from "next/server";

import { createStudioAuth } from "@/lib/studio/create-studio-auth";

export async function GET(request: NextRequest) {
  const studio = createStudioAuth(request);
  if (!studio) return new Response(null, { status: 404 });
  const owner = await studio.getOwner();
  const form = owner
    ? '<form method="post" action="/studio/logout"><button>Sign out</button></form>'
    : '<form method="post" action="/studio/auth"><button>Sign in with Google</button></form>';
  const response = new NextResponse(form, {
    status: owner ? 200 : 401,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
  return studio.withCookies({ response });
}
