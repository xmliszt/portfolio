"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";

/** Add a learnings note with `body` to the campaign and return it. */
export async function createNote(options: {
  campaignId: string;
  body: string;
}) {
  await requireCcOwner();
  const body = options.body.trim();
  if (body === "") throw new Error("A note needs some text");
  const sql = getCcDatabase();
  const data = requireCcRow(
    await sql<CcRow<"notes">[]>`
    insert into command_center.notes (campaign_id, body)
    values (${options.campaignId}, ${body})
    returning *
  `
  );
  revalidatePath("/cc", "layout");
  return data;
}
