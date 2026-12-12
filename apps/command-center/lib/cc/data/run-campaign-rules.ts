import "server-only";

import keyBy from "lodash/keyBy.js";

import { CAMPAIGN_RULES } from "@/lib/cc/campaign-rules";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import {
  evaluateCampaignRules,
  type RuleAction,
  type RulePost,
} from "@/lib/cc/evaluate-campaign-rules";
import { getPostName } from "@/lib/cc/get-post-name";
import { isPlatformId } from "@/lib/cc/is-platform-id";
import { pickRulesCampaignIds } from "@/lib/cc/pick-rules-campaign-ids";
import { buildRuleMessage } from "@/lib/cc/telegram/build-rule-message";
import { sendTelegramMessage } from "@/lib/cc/telegram/send-telegram-message";

import type { PostRow } from "./cc-rows";
import { getCurrentCampaign } from "./get-current-campaign";
import { listCampaignSummaries } from "./list-campaign-summaries";
import { listPostMetrics } from "./list-post-metrics";
import { loadPlannerInput } from "./load-planner-input";
import { syncPostReminders } from "./sync-post-reminders";
import { toStatRows } from "./to-stat-rows";

const REPOST_TITLE = {
  quote: "Quote your post",
  recut: "Re-cut: new first line or cover",
} as const;

function toRulePost(post: PostRow): RulePost[] {
  if (!isPlatformId(post.platform)) return [];
  const at = post.scheduled_at ?? post.posted_at;
  return [
    {
      id: post.id,
      platform: post.platform,
      kind: post.kind,
      status: post.status,
      parentPostId: post.parent_post_id ?? undefined,
      at: at === null ? undefined : new Date(at),
      postedAt: post.posted_at === null ? undefined : new Date(post.posted_at),
    },
  ];
}

async function sendRuleMessage(options: {
  action: RuleAction;
  original: PostRow;
  repostId: string | undefined;
}) {
  return sendTelegramMessage(
    buildRuleMessage({
      action: options.action,
      postName: getPostName(options.original),
      repostId: options.repostId,
    })
  ).catch((error: unknown) => {
    console.error("CC rule message failed", options.action.postId, error);
    return undefined;
  });
}

async function applyRuleAction(options: {
  action: RuleAction;
  original: PostRow;
  now: Date;
}) {
  const { action, original } = options;
  const sql = getCcDatabase();
  switch (action.kind) {
    case "schedule-repost": {
      const isQuote = action.mode === "quote";
      const link = isQuote ? (original.url ?? original.link) : original.link;
      const repost = requireCcRow(
        await sql<CcRow<"posts">[]>`
          insert into command_center.posts (
            campaign_id, platform, kind, parent_post_id, target, title, body,
            hashtags, link, assets, status, repost_as, scheduled_at, scheduled_by, wave
          )
          values (
            ${original.campaign_id}, ${original.platform}, 'repost', ${original.id},
            ${original.target}, ${REPOST_TITLE[action.mode]}, ${original.body},
            ${sql.textArray(original.hashtags)}::text[], ${link}, ${sql.json(original.assets)}::jsonb,
            ${isQuote ? "scheduled" : "draft"}, ${isQuote ? "quote" : "post"},
            ${action.at}, 'planner', ${original.wave}
          )
          returning *
        `
      );
      await syncPostReminders({
        postId: repost.id,
        status: repost.status,
        kind: repost.kind,
        repostAs: repost.repost_as,
        parentPostId: repost.parent_post_id,
        campaignId: repost.campaign_id,
        scheduledAt: repost.scheduled_at,
        postedAt: repost.posted_at,
      });
      const messageId = await sendRuleMessage({
        action,
        original,
        repostId: repost.id,
      });
      return {
        kind: "scheduled" as const,
        postId: original.id,
        repostId: repost.id,
        at: action.at.toISOString(),
        isAnnounced: messageId !== undefined,
      };
    }
    case "suggest-repost":
    case "suggest-recut": {
      const now = options.now.toISOString();
      const marked = await sql<Pick<CcRow<"reminders">, "id">[]>`
        insert into command_center.reminders (post_id, kind, checkpoint, fire_at, sent_at, done_at)
        values (${original.id}, 'repost', '24h', ${now}, ${now}, ${now})
        on conflict (post_id, kind, checkpoint) do nothing
        returning id
      `;
      const reminderId = marked.at(0)?.id;
      if (reminderId === undefined) return undefined;
      const messageId = await sendRuleMessage({
        action,
        original,
        repostId: undefined,
      });
      if (messageId === undefined) {
        await sql`delete from command_center.reminders where id = ${reminderId}`;
      } else {
        await sql`
          update command_center.reminders set telegram_message_id = ${messageId}
          where id = ${reminderId}
        `;
      }
      return messageId === undefined
        ? undefined
        : {
            kind: "suggested" as const,
            postId: original.id,
            rule: action.kind,
          };
    }
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

/** Evaluate `CAMPAIGN_RULES` on `campaignId`'s own posts as of `now`: create each repost the rules schedule (status "scheduled" for a quote-post, a "draft" holding the slot for a re-cut), sync its reminders and announce it on Telegram with a Skip button, and send each suggestion once, recording it as a closed "repost" reminder on the original; one failed action does not stop the others, and none runs once the campaign's `ended_at` is set; return what each action did. */
async function runRulesForCampaign(options: { campaignId: string; now: Date }) {
  const input = await loadPlannerInput({ campaignId: options.campaignId });
  const metrics = await listPostMetrics({
    postIds: input.posts.map((post) => post.id),
  });
  const stats = toStatRows({ posts: input.posts, metrics });
  const sql = getCcDatabase();
  const suggestedRows = await sql<Pick<CcRow<"reminders">, "post_id">[]>`
    select post_id
    from command_center.reminders
    where kind = 'repost'
      and post_id = any(${sql.textArray(input.posts.map((post) => post.id))}::uuid[])
  `;

  const actions = evaluateCampaignRules({
    rules: CAMPAIGN_RULES,
    posts: input.posts.flatMap(toRulePost),
    metrics: stats.metrics,
    suggestedPostIds: suggestedRows.map((row) => row.post_id),
    now: options.now,
    plan: input.plan,
    heat: input.heat,
    occupied: input.occupied,
  });
  const postsById = keyBy(input.posts, (post) => post.id);
  const results = [];
  for (const action of actions) {
    const original = postsById[action.postId];
    if (original === undefined) continue;
    const sql = getCcDatabase();
    const campaign = requireCcRow(
      await sql<Pick<CcRow<"campaigns">, "ended_at">[]>`
      select ended_at
      from command_center.campaigns
      where id = ${options.campaignId}
    `
    );
    if (campaign.ended_at !== null) break;
    results.push(
      await applyRuleAction({ action, original, now: options.now }).catch(
        (error: unknown) => {
          console.error("CC rule action failed", action.postId, error);
          return { kind: "failed" as const, postId: action.postId };
        }
      )
    );
  }
  return { actions: results.filter((result) => result !== undefined) };
}

/** Run `runRulesForCampaign` at `now` for every active campaign and the newest one, and return every campaign's actions plus a `campaign-failed` entry for each campaign whose rules threw. */
export async function runCampaignRules(options: { now: Date }) {
  const [summaries, newest] = await Promise.all([
    listCampaignSummaries(),
    getCurrentCampaign(),
  ]);
  const results = [];
  for (const campaignId of pickRulesCampaignIds({
    summaries,
    newestId: newest?.id,
  })) {
    const outcome = await runRulesForCampaign({
      campaignId,
      now: options.now,
    }).catch((error: unknown) => {
      console.error("CC rules failed for campaign", campaignId, error);
      return {
        actions: [{ kind: "campaign-failed" as const, campaignId }],
      };
    });
    results.push(...outcome.actions);
  }
  return { actions: results };
}
