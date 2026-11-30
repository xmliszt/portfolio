import "server-only";

import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { listUtcDays } from "@/lib/cc/list-utc-days";
import { toKeywordCountRows } from "@/lib/cc/to-keyword-count-rows";

import { fetchXPostCounts } from "./fetch-x-post-counts";

export const MAX_ACTIVE_KEYWORDS = 30;

/** Fetch X's daily post counts for the 6 full UTC days before `now` for every active keyword (at most 30), upsert them into `keyword_counts`, and return each saved keyword with how many days it stored out of the buckets X sent, plus the skipped ones. */
export async function runKeywordCounts(options: {
  bearerToken: string;
  now: Date;
}) {
  const sql = getCcDatabase();
  const keywords = await sql<CcRow<"keywords">[]>`
    select *
    from command_center.keywords
    where archived_at is null
    order by created_at asc
    limit ${MAX_ACTIVE_KEYWORDS}
  `;

  const days = listUtcDays({ now: options.now, count: 6 });
  const startTime = new Date(`${days.at(0)}T00:00:00Z`);
  const endTime = new Date(`${days.at(-1)}T00:00:00Z`);
  endTime.setUTCDate(endTime.getUTCDate() + 1);

  const results = await Promise.all(
    keywords.map(async (keyword) => {
      const counts = await fetchXPostCounts({
        bearerToken: options.bearerToken,
        term: keyword.term,
        startTime,
        endTime,
      });
      if (counts.kind === "error") {
        console.warn(
          `[cc/keywords] X refused "${keyword.term}" (${counts.status}): ${counts.message}`
        );
        return { term: keyword.term, saved: false, status: counts.status };
      }
      const rows = toKeywordCountRows({
        keywordId: keyword.id,
        response: counts.response,
        fetchedAt: options.now,
      });
      try {
        if (rows.length > 0) {
          await sql`
            insert into command_center.keyword_counts ${sql(rows)}
            on conflict (keyword_id, day, source) do update
            set count = excluded.count, fetched_at = excluded.fetched_at
          `;
        }
      } catch (error) {
        console.warn(
          `[cc/keywords] could not save "${keyword.term}": ${error instanceof Error ? error.message : String(error)}`
        );
        return { term: keyword.term, saved: false, status: undefined };
      }
      return {
        term: keyword.term,
        saved: true,
        status: 200,
        days: rows.length,
        buckets: counts.response.data?.length ?? 0,
      };
    })
  );
  return {
    saved: results.flatMap((result) =>
      result.saved && "days" in result
        ? [{ term: result.term, days: result.days, buckets: result.buckets }]
        : []
    ),
    skipped: results.filter((result) => !result.saved),
  };
}
