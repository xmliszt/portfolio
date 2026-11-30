"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { MAX_ACTIVE_KEYWORDS } from "@/lib/cc/x/run-keyword-counts";

/** Start tracking `term` on X in lower case, bringing it back when it was archived; return why when the term is rejected. */
export async function addKeyword(options: {
  term: string;
}): Promise<{ kind: "added" } | { kind: "rejected"; reason: string }> {
  await requireCcOwner();
  const term = options.term.trim().replace(/\s+/gu, " ").toLowerCase();
  const phrase = term.replaceAll('"', "").trim();
  if (phrase === "") {
    return { kind: "rejected", reason: "A keyword needs some text." };
  }
  if (phrase.startsWith("-")) {
    return {
      kind: "rejected",
      reason: "A keyword can't start with -, X would only exclude it.",
    };
  }
  if (term.length > 100) {
    return {
      kind: "rejected",
      reason: "Keep a keyword under 100 characters.",
    };
  }
  const sql = getCcDatabase();
  const [{ count = 0 } = {}] = await sql<{ count: number }[]>`
    select count(*) count
    from command_center.keywords
    where archived_at is null
      and term <> ${term}
  `;
  if (count >= MAX_ACTIVE_KEYWORDS) {
    return {
      kind: "rejected",
      reason: `You can track up to ${MAX_ACTIVE_KEYWORDS} keywords. Archive one first.`,
    };
  }
  await sql`
    insert into command_center.keywords (term, archived_at)
    values (${term}, null)
    on conflict (term) do update
    set archived_at = excluded.archived_at
  `;
  revalidatePath("/cc", "layout");
  return { kind: "added" };
}
