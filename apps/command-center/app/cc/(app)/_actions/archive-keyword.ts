"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Stop tracking the keyword `keywordId`, keeping its counts. */
export async function archiveKeyword(options: { keywordId: string }) {
  await requireCcOwner();
  const sql = getCcDatabase();
  await sql`
    update command_center.keywords
    set archived_at = ${new Date().toISOString()}
    where id = ${options.keywordId}
  `;
  revalidatePath("/cc", "layout");
}
