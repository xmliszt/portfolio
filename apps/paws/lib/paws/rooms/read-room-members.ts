import "server-only";

import { parseRoomMemberRow } from "./parse-room-member-row";

export async function readRoomMembers(
  sql: (query: TemplateStringsArray) => Promise<unknown[]>
) {
  const rows = await sql`
    select room_id, user_id, role, last_seen_at
    from paws.room_members
  `;
  return rows.flatMap((row) => {
    const member = parseRoomMemberRow(row);
    return member === undefined ? [] : [member];
  });
}
