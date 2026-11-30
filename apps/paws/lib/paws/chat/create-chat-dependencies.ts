import "server-only";

import { getPawsDatabase } from "@/lib/paws/get-paws-database";

import type { ChatPipelineDependencies } from "./create-chat-pipeline";

const KEEP_LINES_MS = 60 * 60_000;

/** Return the chat database operations, including pruning a user's rate-limit rows older than `KEEP_LINES_MS` on send. */
export function createChatDependencies(): ChatPipelineDependencies {
  return {
    isPlaying: async ({ roomId, userId, seenSince }) => {
      const sql = getPawsDatabase();
      const rows = await sql`
        select 1 from paws.room_members
        where room_id = ${roomId} and user_id = ${userId}
          and role = 'player' and last_seen_at > ${seenSince}
      `;
      return rows.length > 0;
    },
    countLinesSince: async ({ userId, since }) => {
      const sql = getPawsDatabase();
      const rows = await sql<{ count: string }[]>`
        select count(*) from paws.chat_messages
        where user_id = ${userId} and created_at >= ${since}
      `;
      return Number(rows.at(0)?.count ?? 0);
    },
    insertLine: async ({ roomId, userId }) => {
      const sql = getPawsDatabase();
      return sql.begin(async (transaction) => {
        await transaction`
          delete from paws.chat_messages
          where user_id = ${userId}
            and created_at < ${new Date(Date.now() - KEEP_LINES_MS)}
        `;
        const rows = await transaction<{ id: string }[]>`
          insert into paws.chat_messages (room_id, user_id)
          values (${roomId}, ${userId})
          returning id
        `;
        const row = rows.at(0);
        if (row === undefined)
          throw new Error("Chat line insert returned no row.");
        return row.id;
      });
    },
    deleteLine: async (id) => {
      const sql = getPawsDatabase();
      await sql`delete from paws.chat_messages where id = ${id}`;
    },
    markLine: async ({ id, status }) => {
      const sql = getPawsDatabase();
      await sql`update paws.chat_messages set status = ${status} where id = ${id}`;
    },
    broadcast: async ({ roomId, message }) => {
      const sql = getPawsDatabase();
      await sql`select paws.broadcast_chat(${roomId}::text, ${sql.json(message)}::jsonb)`;
    },
    clock: { now: () => new Date() },
    log: (message, details) => console.warn(message, details),
  };
}
