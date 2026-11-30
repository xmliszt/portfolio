import { type NextRequest } from "next/server";

import { respondWithCcSession } from "@/lib/cc/supabase/respond-with-cc-session";

export function proxy(request: NextRequest) {
  return respondWithCcSession(request);
}

export const config = {
  matcher: "/((?!api(?:/|$)|_next(?:/|$)|.*\\..*).*)",
};
