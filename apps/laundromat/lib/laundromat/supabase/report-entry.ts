import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

type ReportEntryOptions = {
  client: LaundromatSql;
  entryId: number;
  visitorId: string;
  reason: string | undefined;
};

/**
 * Record a report of an entry by a visitor, ignoring repeat reports of the same entry by the same visitor.
 */
export async function reportEntry(options: ReportEntryOptions) {
  await options.client`
    insert into laundro_cafe.entry_reports (entry_id, visitor_id, reason)
    values (${options.entryId}, ${options.visitorId}, ${options.reason?.trim() || null})
    on conflict (entry_id, visitor_id) do nothing
  `;
}
