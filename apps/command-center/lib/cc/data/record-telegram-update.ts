import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";

const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

/** Record `updateId` as received and delete records older than 7 days; return `duplicate` without recording when it was already recorded, throw on any other insert error, and log a failed delete. */
export async function recordTelegramUpdate(options: { updateId: number }) {
  const sql = getCcDatabase();
  const inserted = await sql`
    insert into command_center.telegram_updates (update_id)
    values (${options.updateId})
    on conflict (update_id) do nothing
  `;
  if (inserted.count === 0) return "duplicate";

  await sql`
    delete from command_center.telegram_updates
    where received_at < ${new Date(Date.now() - KEEP_MS)}
  `.catch((error: unknown) =>
    console.error("CC Telegram update prune failed", error)
  );
  return "recorded";
}
