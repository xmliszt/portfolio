"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import {
  type CampaignKind,
  DEFAULT_CAMPAIGN_PLAN,
} from "@/lib/cc/campaign-plan";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getFocusedCampaign } from "@/lib/cc/data/get-focused-campaign";
import { listCampaignPosts } from "@/lib/cc/data/list-campaign-posts";
import { setFocusCookie } from "@/lib/cc/data/set-focus-cookie";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { toCcPostFields } from "@/lib/cc/db/to-cc-post-fields";
import { deriveCampaignCode } from "@/lib/cc/derive-campaign-code";
import { getLinkHost } from "@/lib/cc/get-link-host";
import { isPlatformId } from "@/lib/cc/is-platform-id";
import type { SmartCampaignDraft } from "@/lib/cc/match-smart-campaign-reply";
import { parseCampaignPlan } from "@/lib/cc/parse-campaign-plan";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";
import { pickCampaignColor } from "@/lib/cc/pick-campaign-color";
import type { PlatformId } from "@/lib/cc/platforms";
import { sgtToUtc } from "@/lib/cc/sgt-to-utc";
import { toCampaignPlanJson } from "@/lib/cc/to-campaign-plan-json";
import { toSmartCampaignPostRows } from "@/lib/cc/to-smart-campaign-post-rows";

type KitSource =
  | { kind: "kit"; campaignName: string }
  | { kind: "other-host"; campaignName: string }
  | { kind: "no-link" }
  | { kind: "no-current" };

/** Create a campaign of `kind` starting on `startDate` (SGT) with the default planner settings (an event allows one post per platform a day) plus `kind`, `intent`, `eventDate` and `notBefore`, and `drafts` as its draft posts (replies and comments created a millisecond apart, in plan order), with media from the focused campaign's kit when both campaigns link to the same site, a code from its name and the least used colour, and focus it; return the new campaign's id, how many posts were saved, where media came from, and the refs left without media or without a parent. */
export async function createSmartCampaign(options: {
  name: string;
  link: string;
  makersNote: string;
  startDate: string;
  kind: CampaignKind;
  intent: string;
  eventDate: string | undefined;
  notBefore: { [id in PlatformId]?: string };
  drafts: readonly SmartCampaignDraft[];
}) {
  await requireCcOwner();
  const name = options.name.trim();
  const link = options.link.trim();
  const makersNote = options.makersNote.trim();
  if (name === "") throw new Error("A campaign needs a name");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(options.startDate)) {
    throw new Error("A campaign needs a start date");
  }
  if (options.drafts.length === 0) throw new Error("There are no posts");
  if (options.drafts.some((draft) => !isPlatformId(draft.platformId))) {
    throw new Error("A post has an unknown platform");
  }

  const current = await getFocusedCampaign();
  const host = getLinkHost(link);
  const kitSource: KitSource =
    current === undefined
      ? { kind: "no-current" }
      : host === undefined
        ? { kind: "no-link" }
        : getLinkHost(current.link) === host
          ? { kind: "kit", campaignName: current.name }
          : { kind: "other-host", campaignName: current.name };
  const kitCampaign = kitSource.kind === "kit" ? current : undefined;
  const kitPosts =
    kitCampaign === undefined
      ? []
      : (
          await listCampaignPosts({
            campaignId: kitCampaign.id,
            variant: "mine",
          })
        ).flatMap((post) =>
          isPlatformId(post.platform)
            ? [
                {
                  platformId: post.platform,
                  assets: parsePostAssets(post.assets),
                },
              ]
            : []
        );

  const sql = getCcDatabase();
  const colorRows = await sql<Pick<CcRow<"campaigns">, "color">[]>`
    select color
    from command_center.campaigns
  `;
  const plan = toCampaignPlanJson(
    parseCampaignPlan(
      toCampaignPlanJson({
        ...DEFAULT_CAMPAIGN_PLAN,
        startDate: options.startDate,
        maxPerDay:
          options.kind === "event"
            ? Math.max(
                DEFAULT_CAMPAIGN_PLAN.maxPerDay,
                new Set(options.drafts.map((draft) => draft.platformId)).size
              )
            : DEFAULT_CAMPAIGN_PLAN.maxPerDay,
        kind: options.kind,
        intent: options.intent.trim(),
        eventDate: options.eventDate,
        notBefore: options.notBefore,
      })
    )
  );
  const startsAt = sgtToUtc({ date: options.startDate, time: "00:00" });
  const code = deriveCampaignCode(name);
  const color = pickCampaignColor(colorRows.map((row) => row.color));

  const { campaign, rows } = await sql.begin(async (transaction) => {
    const campaign = requireCcRow(
      await transaction<Pick<CcRow<"campaigns">, "id">[]>`
        insert into command_center.campaigns
          (name, code, color, link, notes, starts_at, plan)
        values
          (${name}, ${code}, ${color}, ${link || null},
           ${makersNote || null}, ${startsAt}, ${transaction.json(plan)}::jsonb)
        returning id
      `
    );

    const rows = toSmartCampaignPostRows({
      campaignId: campaign.id,
      link: link === "" ? undefined : link,
      drafts: options.drafts,
      kitPosts,
      createId: randomUUID,
    });
    const createdAtMs = Date.now();
    if (rows.parents.length > 0) {
      await transaction`
        insert into command_center.posts ${transaction(rows.parents.map(toCcPostFields))}
      `;
    }
    if (rows.children.length > 0) {
      const children = rows.children.map((row, index) =>
        toCcPostFields({
          ...row,
          created_at: new Date(createdAtMs + index).toISOString(),
        })
      );
      await transaction`
        insert into command_center.posts ${transaction(children)}
      `;
    }
    return { campaign, rows };
  });

  await setFocusCookie(campaign.id);
  revalidatePath("/cc", "layout");
  return {
    campaignId: campaign.id,
    postCount: rows.parents.length + rows.children.length,
    kitSource,
    withoutMediaRefs: rows.withoutMediaRefs,
    orphanRefs: rows.orphanRefs,
  };
}
