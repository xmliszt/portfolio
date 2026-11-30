"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Delete the stored Threads token. */
export async function disconnectThreads() {
  await requireCcOwner();
  const sql = getCcDatabase();
  await sql`
    delete from command_center.integrations
    where provider = 'threads'
  `;
  revalidatePath("/cc", "layout");
}
