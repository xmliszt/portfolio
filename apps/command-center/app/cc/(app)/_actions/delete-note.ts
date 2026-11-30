"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

/** Delete the learnings note `noteId`. */
export async function deleteNote(options: { noteId: string }) {
  await requireCcOwner();
  const sql = getCcDatabase();
  await sql`
    delete from command_center.notes
    where id = ${options.noteId}
  `;
  revalidatePath("/cc", "layout");
}
