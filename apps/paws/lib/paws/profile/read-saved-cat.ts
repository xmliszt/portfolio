import "server-only";

import type { SavedCat } from "@/lib/paws/cat-api-types";
import type { PawsTransaction } from "@/lib/paws/supabase/with-paws-session";

import { toSavedCat } from "./to-saved-cat";

/** Return `userId`'s saved cat, or `undefined` when there is none. */
export async function readSavedCat(
  options: { userId: string; sql: PawsTransaction }
): Promise<SavedCat | undefined> {
  const rows = await options.sql`
    select look, voice
    from paws.cats
    where user_id = ${options.userId}
  `;
  return toSavedCat(rows.at(0));
}
