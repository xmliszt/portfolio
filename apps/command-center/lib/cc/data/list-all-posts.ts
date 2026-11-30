import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

import type { PostRow } from "./cc-rows";

/** Return every post in every campaign and every custom post, only those of `variant` when it is set, ordered by `scheduled_at` with unscheduled drafts last. */
export async function listAllPosts(options: { variant?: "mine" | "chatgpt" }) {
  const sql = getCcDatabase();
  return sql<PostRow[]>`
    select *
    from command_center.posts
    ${options.variant === undefined ? sql`` : sql`where variant = ${options.variant}`}
    order by scheduled_at asc nulls last, created_at asc, id asc
  `;
}
