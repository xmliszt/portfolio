import { parseRoomRequest } from "@/lib/paws/rooms/parse-room-request";
import type { LeaveRoomResponse } from "@/lib/paws/rooms/room-api-types";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

function respond(body: LeaveRoomResponse, status: number) {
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
        await transaction`
          delete from paws.room_members
          where room_id = ${body.roomId} and user_id = ${user.userId}
        `;
        return respond({ kind: "left" }, 200);
      },
    });
    return result ?? respond({ kind: "forbidden" }, 401);
  } catch {
    return respond({ kind: "failed" }, 500);
  }
}
