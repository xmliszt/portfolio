import "server-only";

import type { PutCatRequest, SavedCat } from "@/lib/paws/cat-api-types";
import { getPawsDatabase } from "@/lib/paws/get-paws-database";

import { toSavedCat } from "./to-saved-cat";

/** Create or update `userId`'s cat look and voice, and return the saved cat. */
export async function saveCat(options: {
  userId: string;
  cat: PutCatRequest;
}): Promise<SavedCat> {
  const sql = getPawsDatabase();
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
