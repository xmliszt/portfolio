import "server-only";

import { getPawsDatabase } from "@/lib/paws/get-paws-database";

import type { VerifiedPawsUser } from "./read-request-user";

type BeginTransaction = ReturnType<typeof getPawsDatabase>["begin"];
export type PawsTransaction = Parameters<Parameters<BeginTransaction>[1]>[0];

/** Run `work` under the user's Paws lock, or return `undefined` if the session was revoked. */
export async function withPawsSession<T>(options: {
  user: VerifiedPawsUser;
  work: (transaction: PawsTransaction) => Promise<T>;
}) {
  const sql = getPawsDatabase();
  return sql.begin("isolation level read committed", async (transaction) => {
    await transaction`select paws.lock_account(${options.user.userId}::uuid)`;
    const rows = await transaction<{ revoked: boolean }[]>`
      select paws.is_session_revoked(
        ${options.user.userId}::uuid,
        ${options.user.sessionId}::uuid
      ) as revoked
    `;
    if (rows.at(0)?.revoked !== false) return undefined;
    return options.work(transaction);
  });
}
