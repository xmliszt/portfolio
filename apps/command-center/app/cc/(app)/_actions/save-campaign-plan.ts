"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CampaignPlan } from "@/lib/cc/campaign-plan";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { parseCampaignPlan } from "@/lib/cc/parse-campaign-plan";
import { toCampaignPlanJson } from "@/lib/cc/to-campaign-plan-json";

/** Save `plan` as `campaignId`'s planner settings, with out-of-range fields replaced by the defaults, and return what was saved. */
export async function saveCampaignPlan(options: {
  campaignId: string;
  plan: CampaignPlan;
}) {
  await requireCcOwner();
  const plan = parseCampaignPlan(toCampaignPlanJson(options.plan));
  const sql = getCcDatabase();
  await sql`
    update command_center.campaigns
    set plan = ${sql.json(toCampaignPlanJson(plan))}::jsonb
    where id = ${options.campaignId}
  `;
  revalidatePath("/cc", "layout");
  return plan;
}
