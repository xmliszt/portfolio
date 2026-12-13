"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { loadPlannerInput } from "@/lib/cc/data/load-planner-input";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { planCampaignSchedule } from "@/lib/cc/plan-campaign-schedule";

const MAX_PLAN_AGE_MS = 60 * 60 * 1000;

/** Plan `campaignId` again as of `plannedAt` (or now when that is in the future or over an hour old), move each post the plan moves to a time still ahead with its unposted replies and comments, mark it `scheduled_by = 'planner'`, resync reminders, and return how many posts moved. */
export async function applyCampaignPlan(options: {
  campaignId: string;
  includeUserPlaced: boolean;
  plannedAt: string;
}) {
  await requireCcOwner();
  const now = new Date();
  const plannedAt = new Date(options.plannedAt);
  const ageMs = now.getTime() - plannedAt.getTime();
  const input = await loadPlannerInput({ campaignId: options.campaignId });
  const moves = planCampaignSchedule({
    posts: input.plannerPosts,
    plan: input.plan,
    heat: input.heat,
    now: ageMs >= 0 && ageMs < MAX_PLAN_AGE_MS ? plannedAt : now,
    includeUserPlaced: options.includeUserPlaced,
    occupied: input.occupied,
  }).flatMap((row) =>
    row.kind === "moved" && row.proposed.getTime() > now.getTime()
      ? [{ postId: row.postId, at: row.proposed }]
      : []
  );

  const sql = getCcDatabase();
  const moved = await sql.begin((transaction) =>
    moves.map(
      (move) => transaction<CcRow<"posts">[]>`
      select * from command_center.reschedule_post(${move.postId}, ${move.at.toISOString()}, 'planner')
    `
    )
  );
  await Promise.all(
    moved.flat().map((row) =>
      syncPostReminders({
        postId: row.id,
        status: row.status,
        kind: row.kind,
        repostAs: row.repost_as,
        parentPostId: row.parent_post_id,
        campaignId: row.campaign_id,
        scheduledAt: row.scheduled_at,
        postedAt: row.posted_at,
      })
    )
  );
  revalidatePath("/cc", "layout");
  return { movedCount: moves.length };
}
