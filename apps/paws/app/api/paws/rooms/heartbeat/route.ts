import { ROOM_LIMITS } from "@/lib/paws/room-limits";
import { parseRoomRequest } from "@/lib/paws/rooms/parse-room-request";
import { readRoomMembers } from "@/lib/paws/rooms/read-room-members";
import type { HeartbeatResponse } from "@/lib/paws/rooms/room-api-types";
import { ROOM_TIMING } from "@/lib/paws/rooms/room-timing";
import { shouldWatcherMove } from "@/lib/paws/rooms/should-watcher-move";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

function respond(body: HeartbeatResponse, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const user = await readRequestUser(request);
  if (user === undefined) return respond({ kind: "forbidden" }, 401);
  const body = parseRoomRequest(await request.json().catch(() => undefined));
  if (body === undefined) return respond({ kind: "failed" }, 400);
  try {
    const result = await withPawsSession({
      user,
      work: async (transaction) => {
        const now = Date.now();
        const updated = await transaction<{ role: string }[]>`
          update paws.room_members
          set last_seen_at = ${new Date(now)}
          where room_id = ${body.roomId} and user_id = ${user.userId}
            and last_seen_at > ${new Date(now - ROOM_TIMING.memberFreshMs)}
          returning role
        `;
        const member = updated.at(0);
        if (member === undefined) return respond({ kind: "gone" }, 200);
        if (member.role !== "watcher") return respond({ kind: "seen" }, 200);
        const members = await readRoomMembers(transaction);
        const isMoving = shouldWatcherMove({
          members,
          userId: user.userId,
          roomId: body.roomId,
          now,
          freshMs: ROOM_TIMING.memberFreshMs,
          maxWatchers: ROOM_LIMITS.maxWatchers,
        });
        return respond({ kind: isMoving ? "move" : "seen" }, 200);
      },
    });
    return result ?? respond({ kind: "sessionRevoked" }, 401);
  } catch {
    return respond({ kind: "failed" }, 500);
  }
}
