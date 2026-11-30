import { ROOM_LIMITS } from "@/lib/paws/room-limits";
import type { RoomRole } from "@/lib/paws/room-source";
import { getRoomTopic } from "@/lib/paws/rooms/get-room-topic";
import { parseJoinRoomRequest } from "@/lib/paws/rooms/parse-join-room-request";
import { pickRoom } from "@/lib/paws/rooms/pick-room";
import { readRoomMembers } from "@/lib/paws/rooms/read-room-members";
import type { JoinRoomResponse } from "@/lib/paws/rooms/room-api-types";
import { ROOM_TIMING } from "@/lib/paws/rooms/room-timing";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

function respond(body: JoinRoomResponse, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const user = await readRequestUser(request);
  if (user === undefined) return respond({ kind: "forbidden" }, 401);
  const { wantsToPlay, roomId: preferredRoomId } = parseJoinRoomRequest(
    await request.json().catch(() => undefined)
  );
  const role: RoomRole =
    wantsToPlay && !user.isAnonymous ? "player" : "watcher";
  try {
    const result = await withPawsSession({
      user,
      work: async (transaction) => {
        await transaction`
          select pg_advisory_xact_lock(hashtext('paws.room-allocation'), 0)
        `;
        const now = Date.now();
        const joinWindowStart = new Date(now - ROOM_TIMING.joinWindowMs);
        await transaction`
          delete from paws.room_joins
          where user_id = ${user.userId} and created_at < ${joinWindowStart}
        `;
        const joins = await transaction<{ count: string }[]>`
          select count(*) from paws.room_joins where user_id = ${user.userId}
        `;
        if (Number(joins.at(0)?.count) >= ROOM_TIMING.maxJoinsPerWindow)
          return respond({ kind: "tooManyJoins" }, 429);

        const freshCutoff = new Date(now - ROOM_TIMING.memberFreshMs);
        await transaction`
          delete from paws.room_members where last_seen_at < ${freshCutoff}
        `;
        const members = await readRoomMembers(transaction);
        const picked = pickRoom({
          members,
          userId: user.userId,
          role,
          now,
          freshMs: ROOM_TIMING.memberFreshMs,
          limits: ROOM_LIMITS,
          createRoomId: () => crypto.randomUUID(),
          preferredRoomId,
        });
        await transaction`
          insert into paws.room_joins (user_id, created_at)
          values (${user.userId}, ${new Date(now)})
        `;
        await transaction`
          delete from paws.room_members
          where user_id = ${user.userId} and room_id <> ${picked.roomId}
        `;
        await transaction`
          insert into paws.room_members (room_id, user_id, role, last_seen_at)
          values (${picked.roomId}, ${user.userId}, ${role}, ${new Date(now)})
          on conflict (room_id, user_id) do update set
            role = excluded.role,
            last_seen_at = excluded.last_seen_at
        `;
        return respond(
          {
            kind: "joined",
            roomId: picked.roomId,
            topic: getRoomTopic(picked.roomId),
            role,
          },
          200
        );
      },
    });
    return result ?? respond({ kind: "sessionRevoked" }, 401);
  } catch {
    return respond({ kind: "failed" }, 500);
  }
}
