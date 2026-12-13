"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { toCcPostFields } from "@/lib/cc/db/to-cc-post-fields";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { MANAGED_PUBLISH_PLATFORMS } from "@/lib/cc/managed-publish/platforms";

/** Save `body` as the ChatGPT variant of `postId`: update the variant already in its `variant_group`, or create a draft copy with `variant = "chatgpt"` and give the original a `variant_group` when it has none; return the variant. */
export async function saveChatgptVariant(options: {
  postId: string;
  body: string;
}) {
  await requireCcOwner();
  const sql = getCcDatabase();
  const original = requireCcRow(
    await sql<CcRow<"posts">[]>`
    select *
    from command_center.posts
    where id = ${options.postId}
      and variant = 'mine'
  `
  );

  const now = new Date().toISOString();
  const variantGroup = original.variant_group ?? crypto.randomUUID();
  if (original.variant_group === null) {
    await sql`
      update command_center.posts
      set variant_group = ${variantGroup}, updated_at = ${now}
      where id = ${original.id}
    `;
  }

  const existing = getOptionalCcRow(
    await sql<Pick<CcRow<"posts">, "id">[]>`
    select id
    from command_center.posts
    where variant_group = ${variantGroup}
      and variant = 'chatgpt'
    limit 1
  `
  );

  const variant = requireCcRow(
    existing === null
      ? await sql<CcRow<"posts">[]>`
      insert into command_center.posts ${sql(
        toCcPostFields({
          campaign_id: original.campaign_id,
          project: original.project,
          platform: original.platform,
          kind: original.kind,
          parent_post_id: original.parent_post_id,
          original_ref: original.original_ref,
          target: original.target,
          scheduled_at: original.scheduled_at,
          status: "draft",
          title: original.title,
          body: options.body,
          hashtags: original.hashtags,
          link: original.link,
          assets: original.assets,
          variant: "chatgpt",
          variant_group: variantGroup,
        })
      )}
      returning *
    `
      : await sql<CcRow<"posts">[]>`
      update command_center.posts
      set body = ${options.body}, updated_at = ${now},
        auto_publish = case when status in ('draft', 'scheduled')
          and platform = any(${sql.textArray(MANAGED_PUBLISH_PLATFORMS)}::text[])
          then false else auto_publish end,
        publish_options = case when status in ('draft', 'scheduled')
          and platform = any(${sql.textArray(MANAGED_PUBLISH_PLATFORMS)}::text[])
          then null else publish_options end
      where id = ${existing.id}
        and (status = 'posted' or (publish_request_started_at is null
          and (publish_options is null or publish_claimed_at is null or publish_error is not null)))
      returning *
    `
  );
  if (
    existing !== null &&
    isManagedPublishPlatform(variant.platform) &&
    !variant.auto_publish &&
    variant.status === "scheduled"
  ) {
    await sql`
      update command_center.reminders
      set sent_at = null, done_at = null
      where post_id = ${variant.id} and kind = 'post'
        and telegram_message_id is null
        and exists (
          select 1 from command_center.posts
          where id = ${variant.id} and updated_at = ${now}::text::timestamptz
            and auto_publish = false
        )
    `;
  }
  revalidatePath("/cc", "layout");
  return variant;
}
