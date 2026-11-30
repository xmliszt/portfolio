import "server-only";

import { cache } from "react";

import { summariseCampaigns } from "@/lib/cc/summarise-campaigns";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { PostRow } from "./cc-rows";

import { listCampaigns } from "./list-campaigns";

/** Return a summary of every campaign as of the time of the call, active campaigns first. */
export const listCampaignSummaries = cache(async () => {
  const now = new Date();
  const sql = getCcDatabase();
  const [campaigns, posts] = await Promise.all([
    listCampaigns(),
    sql<PostRow[]>`
      select *
      from command_center.posts
      where campaign_id is not null and variant = 'mine' and status = 'scheduled'
        and scheduled_at > ${now}
    `,
  ]);
  return summariseCampaigns({ campaigns, posts, now });
});
