"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { syncPostReminders } from "@/lib/cc/data/sync-post-reminders";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { toCcPostFields } from "@/lib/cc/db/to-cc-post-fields";
import { isPlatformId } from "@/lib/cc/is-platform-id";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { parseXCommunityId } from "@/lib/cc/x/parse-x-community-id";

type EditablePostFields = Partial<
  Pick<
    PostRow,
    | "platform"
    | "kind"
    | "parent_post_id"
    | "target"
    | "scheduled_at"
    | "status"
    | "title"
    | "body"
    | "hashtags"
    | "link"
    | "original_ref"
    | "repost_as"
    | "assets"
    | "url"
    | "variant"
    | "variant_group"
    | "wave"
    | "project"
  >
>;

/** Create a post (when `postId` is unset) or update the given fields of `postId`, in `campaignId` or as a custom post when `campaignId` is unset, with an X community link stored as its id and auto-post turned off and its unsent "post" reminder reopened when `original_ref` changes, then resync its reminders; return the saved post. */
export async function savePost(options: {
  postId?: string;
  campaignId: string | undefined;
  fields: EditablePostFields;
}) {
  await requireCcOwner();
  if (
    options.fields.platform !== undefined &&
    !isPlatformId(options.fields.platform)
  ) {
    throw new Error(`Unknown platform ${options.fields.platform}`);
  }
  if (
    options.postId === undefined &&
    options.campaignId === undefined &&
    (options.fields.project ?? "").trim() === ""
  ) {
    throw new Error("A custom post needs a project");
  }
  const target = options.fields.target;
  const fields =
    typeof target === "string" && target.includes("/i/communities/")
      ? { ...options.fields, target: parseXCommunityId(target) ?? target }
      : options.fields;
  const sql = getCcDatabase();
  const current =
    options.postId === undefined
      ? null
      : getOptionalCcRow(
          await sql<
            Pick<
              PostRow,
              | "platform"
              | "status"
              | "original_ref"
              | "auto_publish"
              | "updated_at"
            >[]
          >`
          select platform, status, original_ref, auto_publish, updated_at
          from command_center.posts
          where id = ${options.postId}
        `
        );
  const isOriginalChanged =
    current !== null &&
    fields.original_ref !== undefined &&
    fields.original_ref !== null &&
    current.original_ref !== fields.original_ref;
  const isManagedDraft =
    current !== null &&
    (current.status === "draft" || current.status === "scheduled") &&
    isManagedPublishPlatform(current.platform);
  const shouldDisarm =
    isOriginalChanged || (isManagedDraft && current.auto_publish);
  const post = requireCcRow(
    options.postId === undefined
      ? await sql<PostRow[]>`
      insert into command_center.posts ${sql(
        toCcPostFields({
          campaign_id: options.campaignId ?? null,
          ...fields,
          platform: fields.platform ?? "x",
        })
      )}
      returning *
    `
      : await sql<PostRow[]>`
      update command_center.posts
      set ${sql(
        toCcPostFields({
          ...fields,
          ...(shouldDisarm ? { auto_publish: false } : {}),
          updated_at: new Date().toISOString(),
        })
      )}
      ${isManagedDraft ? sql`, publish_options = null` : sql``}
      where id = ${options.postId}
        ${
          isManagedDraft
            ? sql`
          and updated_at = ${current.updated_at}::text::timestamptz
          and status in ('draft', 'scheduled')
          and publish_request_started_at is null
          and (publish_claimed_at is null or publish_error is not null)
        `
            : sql``
        }
        and (platform <> 'xiaohongshu' or publish_request_started_at is null)
        and campaign_id is not distinct from ${options.campaignId ?? null}::uuid
      returning *
    `
  );
  if (shouldDisarm && current?.auto_publish) {
    await sql`
      update command_center.reminders
      set sent_at = null, done_at = null
      where post_id = ${post.id}
        and kind = 'post'
        and telegram_message_id is null
    `;
  }

  await syncPostReminders({
    postId: post.id,
    status: post.status,
    kind: post.kind,
    repostAs: post.repost_as,
    parentPostId: post.parent_post_id,
    campaignId: post.campaign_id,
    scheduledAt: post.scheduled_at,
    postedAt: post.posted_at,
  });
  revalidatePath("/cc", "layout");
  return post;
}
