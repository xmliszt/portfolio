import "server-only";

import { createCcAuthClient } from "@/lib/cc/supabase/create-cc-auth-client";

import { isCcOwnerEmail } from "./is-cc-owner-email";

/** Return the signed-in Supabase user when they are the command center owner, or `undefined` otherwise. */
export async function getCcOwner() {
  const supabase = await createCcAuthClient();
  const user = (await supabase?.auth.getUser())?.data.user;
  return isCcOwnerEmail(user?.email) ? (user ?? undefined) : undefined;
}
