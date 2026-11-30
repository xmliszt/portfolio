import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

import {
  type AppendEntryRejection,
  isAppendEntryRejection,
  type NotebookEntry,
  type NotebookScript,
} from "@/lib/laundromat/supabase/notebook-types";

type AppendEntryOptions = {
  client: LaundromatSql;
  visitorId: string;
  body: string;
  signOff: string | undefined;
  script: NotebookScript;
  lineCount: number;
};

type AppendEntryResult =
  | { kind: "placed"; entry: NotebookEntry }
  | { kind: "rejected"; reason: AppendEntryRejection };

/**
 * Place an entry on the next free lines of the current notebook through `append_entry`.
 * Returns `rejected` with the database's reason for validation and rate-limit failures; throws on any other error.
 */
export async function appendEntry(
  options: AppendEntryOptions
): Promise<AppendEntryResult> {
  try {
    const [row] = await options.client<{ entry: NotebookEntry }[]>`
      select pg_catalog.to_jsonb(placed) as entry
      from laundro_cafe.append_entry(
        ${options.visitorId}::uuid, ${options.body}::text,
        ${options.signOff ?? ""}::text, ${options.script}::text, ${options.lineCount}::integer
      ) as placed
    `;
    if (row === undefined) throw new Error("append_entry returned no row");
    return { kind: "placed", entry: row.entry };
  } catch (error) {
    if (error instanceof Error && isAppendEntryRejection(error.message)) {
      return { kind: "rejected", reason: error.message };
    }
    throw error;
  }
}
