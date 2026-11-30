import "server-only";

import type { SavedCat } from "@/lib/paws/cat-api-types";
import { getPawsDatabase } from "@/lib/paws/get-paws-database";

import { toSavedCat } from "./to-saved-cat";

/** Return `userId`'s saved cat, or `undefined` when there is none. */
export async function readSavedCat(
  userId: string
): Promise<SavedCat | undefined> {
  const sql = getPawsDatabase();
  const rows = await sql`
    select look, voice
    from paws.cats
    where user_id = ${userId}
  `;
  return toSavedCat(rows.at(0));
}
