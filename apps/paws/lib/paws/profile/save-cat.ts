import "server-only";

import type { PutCatRequest, SavedCat } from "@/lib/paws/cat-api-types";
import type { PawsTransaction } from "@/lib/paws/supabase/with-paws-session";

import { toSavedCat } from "./to-saved-cat";

/** Create or update `userId`'s cat look and voice, and return the saved cat. */
export async function saveCat(options: {
  sql: PawsTransaction;
  userId: string;
  cat: PutCatRequest;
}): Promise<SavedCat> {
  const { sql } = options;
  const rows = await sql`
    insert into paws.cats (user_id, look, voice, updated_at)
    values (${options.userId}, ${sql.json(options.cat.look)}, ${sql.json(options.cat.voice)}, now())
    on conflict (user_id) do update set
      look = excluded.look,
      voice = excluded.voice,
      updated_at = excluded.updated_at
    returning look, voice
  `;
  const saved = toSavedCat(rows.at(0));
  if (saved === undefined) throw new Error("Saved cat row did not parse");
  return saved;
}
