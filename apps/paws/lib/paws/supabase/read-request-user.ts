import "server-only";

import { createClient } from "@supabase/supabase-js";

import { readAccessTokenSessionId } from "@/lib/paws/auth/read-access-token-session-id";

export type RequestUser = { userId: string; isAnonymous: boolean };

export type VerifiedPawsUser = RequestUser & { sessionId: string };

/** Return the Supabase user behind the request's `Authorization: Bearer` access token, or `undefined` when there is no valid token. */
export async function readRequestUser(
  request: Request
): Promise<VerifiedPawsUser | undefined> {
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer (.+)$/)
    ?.at(1);
  if (token === undefined) return undefined;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey)
    throw new Error("Supabase Auth configuration is required.");
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || data.user === null) return undefined;
  const sessionId = readAccessTokenSessionId(token);
  if (sessionId === undefined) return undefined;
  return {
    userId: data.user.id,
    isAnonymous: data.user.is_anonymous ?? false,
    sessionId,
  };
}
