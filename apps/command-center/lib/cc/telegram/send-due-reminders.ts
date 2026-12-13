import "server-only";

import { buildComposeUrl } from "@/lib/cc/build-compose-url";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { signAssetUrls } from "@/lib/cc/data/sign-asset-urls";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { formatSgt } from "@/lib/cc/format-sgt";
import { getOriginalUrl } from "@/lib/cc/get-original-url";
import { getPostCopyText } from "@/lib/cc/get-post-copy-text";
import { isPlatformId } from "@/lib/cc/is-platform-id";
import {
  METRIC_SYNC_GRACE_MS,
  METRIC_SYNC_PLATFORM_IDS,
} from "@/lib/cc/metric-sync-platforms";
import { parsePostAssets } from "@/lib/cc/parse-post-assets";
import { getCcWorkerStorage } from "@/lib/cc/supabase/get-cc-worker-storage";

import { buildReminderMessage } from "./build-reminder-message";
import { sendTelegramMessage } from "./send-telegram-message";
import { TelegramSendError } from "./telegram-send-error";

const BATCH_SIZE = 10;
const STALE_CLAIM_MS = 5 * 60_000;
const MEDIA_LINK_EXPIRES_IN_S = 24 * 60 * 60;

/** Claim up to `BATCH_SIZE` due reminders that are unsent (a "log" reminder of a `METRIC_SYNC_PLATFORM_IDS` post only once `METRIC_SYNC_GRACE_MS` has passed), or were claimed over 5 minutes ago without a `telegram_message_id`, by stamping `sent_at`; send each one, store its `telegram_message_id`, close one of a kind it has no message for or a "post" reminder of a post CC posts by itself or that is already posted, release a reminder whose send failed for a passing reason so the next run retries it, and close one Telegram rejected; return how many were sent. */
export async function sendDueReminders(options: { now: Date }) {
  const sql = getCcDatabase();
  const isManagedPublishing = sql`
    posts.publish_request_started_at is not null
    or (posts.publish_options is not null and posts.publish_claimed_at is not null and posts.publish_error is null)
  `;
  const staleBefore = new Date(
    options.now.getTime() - STALE_CLAIM_MS
  ).toISOString();
  const syncGraceStart = new Date(
    options.now.getTime() - METRIC_SYNC_GRACE_MS
  ).toISOString();
  const reminders = await sql<
    (CcRow<"reminders"> & { post: CcRow<"posts"> })[]
  >`
    select reminders.*, to_jsonb(posts) post
    from command_center.reminders
    join command_center.posts on posts.id = reminders.post_id
    where fire_at <= ${options.now.toISOString()}
      and (sent_at is null or (telegram_message_id is null and sent_at < ${staleBefore}))
      and done_at is null
      and not (reminders.kind = 'post' and (${isManagedPublishing}))
      and not (
        reminders.kind = 'log'
        and posts.platform = any(${sql.textArray(METRIC_SYNC_PLATFORM_IDS)}::text[])
        and fire_at > ${syncGraceStart}
      )
    order by fire_at asc
    limit ${BATCH_SIZE}
  `;
  if (reminders.length === 0) return { sent: 0 };
  const claimedAt = options.now.toISOString();
  const claimed = await Promise.all(
    reminders.map(async (reminder) => {
      const data = await sql`
        update command_center.reminders set sent_at = ${claimedAt}
        where id = ${reminder.id} and sent_at is not distinct from ${reminder.sent_at}::text::timestamptz
          and done_at is null
          and not (kind = 'post' and exists (
            select 1 from command_center.posts
            where posts.id = ${reminder.post_id} and (${isManagedPublishing})
          ))
        returning id
      `;
      return data.length === 1 ? [reminder] : [];
    })
  );

  const results = await Promise.all(
    claimed.flat().map(async (reminder) => {
      const post = reminder.post;
      const isPostHandled =
        reminder.kind === "post" &&
        (post.auto_publish || post.status === "posted");
      if (
        !isPlatformId(post.platform) ||
        post.status === "skipped" ||
        isPostHandled
      ) {
        await sql`
          update command_center.reminders
          set done_at = ${options.now.toISOString()}
          where id = ${reminder.id}
        `;
        return { id: reminder.id, isSent: false };
      }
      const platformId = post.platform;
      const reminderPost = {
        id: post.id,
        platformId,
        title: post.title,
        body: post.body,
        target: post.target,
        url: post.url,
      };
      const message = await (async () => {
        switch (reminder.kind) {
          case "post": {
            const children = await sql<
              Pick<CcRow<"posts">, "title" | "assets">[]
            >`
              select title, assets
              from command_center.posts
              where parent_post_id = ${post.id}
                and kind in ('reply', 'comment')
                and status <> 'skipped'
              order by created_at asc
            `;
            const assets = [
              { label: undefined, assets: post.assets },
              ...children.map((child) => ({
                label: child.title ?? "Reply",
                assets: child.assets,
              })),
            ].flatMap((group) =>
              parsePostAssets(group.assets).flatMap((asset) =>
                asset.path === undefined
                  ? []
                  : [
                      {
                        file:
                          group.label === undefined
                            ? asset.file
                            : `${group.label} · ${asset.file}`,
                        path: asset.path,
                      },
                    ]
              )
            );
            const urls = await signAssetUrls({
              getAssetStorage: getCcWorkerStorage,
              paths: assets.map((asset) => asset.path),
              expiresInS: MEDIA_LINK_EXPIRES_IN_S,
              isDownload: true,
            });
            return buildReminderMessage({
              kind: "post",
              post: reminderPost,
              media: assets.flatMap((asset) => {
                const url = urls[asset.path];
                return url === undefined ? [] : [{ file: asset.file, url }];
              }),
              timeLabel: formatSgt({
                date: new Date(post.scheduled_at ?? reminder.fire_at),
                pattern: "HH:mm",
              }),
              composeUrl: buildComposeUrl({
                platformId,
                body: getPostCopyText({
                  body: post.body,
                  hashtags: post.hashtags,
                }),
                title: post.title ?? undefined,
                link: post.link ?? undefined,
                target: post.target ?? undefined,
                originalUrl: getOriginalUrl(post),
              }).url,
            });
          }
          case "reply":
            return buildReminderMessage({
              kind: "reply",
              post: reminderPost,
            });
          case "log": {
            const last = getOptionalCcRow(
              await sql<CcRow<"post_metrics">[]>`
              select *
              from command_center.post_metrics
              where post_id = ${post.id}
              order by captured_at desc
              limit 1
            `.catch(() => [])
            );
            return buildReminderMessage({
              kind: "log",
              post: reminderPost,
              checkpoint: reminder.checkpoint ?? "extra",
              lastValues: last ?? {},
            });
          }
          default:
            return undefined;
        }
      })();
      if (message === undefined) {
        await sql`
          update command_center.reminders
          set done_at = ${claimedAt}
          where id = ${reminder.id}
        `;
        return { id: reminder.id, isSent: false };
      }

      if (reminder.kind === "post") {
        const [current] = await sql`
          select not (posts.auto_publish or posts.status in ('posted', 'skipped')
            or (${isManagedPublishing})) as remind
          from command_center.posts
          where posts.id = ${post.id}
        `;
        if (current?.remind !== true) {
          await sql`
            update command_center.reminders
            set sent_at = null
            where id = ${reminder.id} and sent_at = ${claimedAt}::text::timestamptz
              and telegram_message_id is null and done_at is null
          `;
          return { id: reminder.id, isSent: false };
        }
      }
      const messageId = await sendTelegramMessage(message).catch(
        async (sendError: unknown) => {
          console.error("CC reminder send failed", reminder.id, sendError);
          const isPermanent =
            sendError instanceof TelegramSendError &&
            sendError.status >= 400 &&
            sendError.status < 500 &&
            sendError.status !== 429;
          await sql`
            update command_center.reminders
            set ${sql(isPermanent ? { done_at: claimedAt } : { sent_at: null })}
            where id = ${reminder.id}
          `;
          return undefined;
        }
      );
      if (messageId === undefined) return { id: reminder.id, isSent: false };
      await sql`
        update command_center.reminders
        set telegram_message_id = ${messageId}
        where id = ${reminder.id}
      `;
      return { id: reminder.id, isSent: true };
    })
  );
  return { sent: results.filter((result) => result.isSent).length };
}
