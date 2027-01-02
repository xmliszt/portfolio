import { type NextRequest, NextResponse } from "next/server";

import { createStudioAuth } from "@/lib/studio/create-studio-auth";

export async function POST(request: NextRequest) {
  const studio = createStudioAuth(request);
  const denied = new NextResponse(null, { status: 403 });
  if (!studio) return denied;
  if (!(await studio.getOwner()))
    return studio.withCookies({ response: denied });
  const result = await studio.auth.signOut({ scope: "local" });
  const response = result.error
    ? new NextResponse(null, { status: 502 })
    : NextResponse.redirect(studio.origin + "/studio", 303);
  return studio.withCookies({ response, clear: true });
}
