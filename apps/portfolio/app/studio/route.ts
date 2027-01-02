import { type NextRequest, NextResponse } from "next/server";

import { createStudioAuth } from "@/lib/studio/create-studio-auth";
import { renderStudioDocument } from "@/lib/studio/render-studio-document";

export async function GET(request: NextRequest) {
  const studio = createStudioAuth(request);
  if (!studio) return new Response(null, { status: 404 });
  const signedIn = Boolean(await studio.getOwner());
  const response = new NextResponse(renderStudioDocument(signedIn), {
    status: signedIn ? 200 : 401,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
  return studio.withCookies({ response });
}
