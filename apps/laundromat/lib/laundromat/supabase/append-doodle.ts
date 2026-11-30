import "server-only";

import type { DoodleDrawing } from "@/lib/laundromat/notebook/doodle-stroke";
import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";
import {
  type AppendEntryRejection,
  isAppendEntryRejection,
  type NotebookEntry,
} from "@/lib/laundromat/supabase/notebook-types";

type AppendDoodleOptions = {
  client: LaundromatSql;
  visitorId: string;
  drawing: DoodleDrawing;
  lineCount: number;
};

type AppendDoodleResult =
  | { kind: "placed"; entry: NotebookEntry }
  | { kind: "rejected"; reason: AppendEntryRejection };

/**
 * Place a doodle on the next free lines of the current notebook through `append_doodle`.
 * Returns `rejected` with the database's reason for validation and rate-limit failures; throws on any other error.
 */
export async function appendDoodle(
  options: AppendDoodleOptions
): Promise<AppendDoodleResult> {
  try {
    const [row] = await options.client<{ entry: NotebookEntry }[]>`
      select pg_catalog.to_jsonb(placed) as entry
      from laundro_cafe.append_doodle(
        ${options.visitorId}::uuid, ${options.client.json(options.drawing)}::jsonb,
        ${options.lineCount}::integer
      ) as placed
    `;
    if (row === undefined) throw new Error("append_doodle returned no row");
    return { kind: "placed", entry: row.entry };
  } catch (error) {
    if (error instanceof Error && isAppendEntryRejection(error.message)) {
      return { kind: "rejected", reason: error.message };
    }
    throw error;
  }
}
