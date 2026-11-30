import "server-only";

import type { LaundromatLocale } from "@/lib/laundromat/i18n/laundromat-locales";
import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

type RecordVisitOptions = {
  client: LaundromatSql;
  visitorId: string;
  legacyVisitorId: string | undefined;
  locale: LaundromatLocale;
  country: string | undefined;
  referrerHost: string | undefined;
};

/** Count a visit by `visitorId` on today's UTC date through `record_visit`, first moving any rows under `legacyVisitorId` to `visitorId`, keeping the first visit's `locale`, `country` and `referrerHost` for the day, and throw on a database error. */
export async function recordVisit(options: RecordVisitOptions) {
  await options.client`
    select laundro_cafe.record_visit(
      ${options.visitorId}::uuid, ${options.locale}::text,
      ${options.country ?? null}::text, ${options.referrerHost ?? null}::text,
      ${options.legacyVisitorId ?? null}::uuid
    )
  `;
}
