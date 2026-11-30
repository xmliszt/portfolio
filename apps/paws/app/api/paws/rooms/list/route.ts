import { readRoomMembers } from "@/lib/paws/rooms/read-room-members";
import type { ListRoomsResponse } from "@/lib/paws/rooms/room-api-types";
import { ROOM_TIMING } from "@/lib/paws/rooms/room-timing";
import { summarizeRooms } from "@/lib/paws/rooms/summarize-rooms";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

function respond(body: ListRoomsResponse, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const user = await readRequestUser(request);
  if (user === undefined) return respond({ kind: "forbidden" }, 401);
  try {
    const result = await withPawsSession({
      user,
      work: async (transaction) => {
        const members = await readRoomMembers(transaction);
        return respond(
          {
            kind: "rooms",
            rooms: summarizeRooms({
              members,
              now: Date.now(),
              freshMs: ROOM_TIMING.memberFreshMs,
            }),
          },
          200
        );
      },
    });
    return result ?? respond({ kind: "forbidden" }, 401);
  } catch {
    return respond({ kind: "failed" }, 500);
  }
}
