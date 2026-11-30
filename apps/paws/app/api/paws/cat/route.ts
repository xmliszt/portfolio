import type { GetCatResponse, PutCatResponse } from "@/lib/paws/cat-api-types";
import { parseCatLook } from "@/lib/paws/parse-cat-look";
import { parseVoiceSettings } from "@/lib/paws/profile/parse-voice-settings";
import { readSavedCat } from "@/lib/paws/profile/read-saved-cat";
import { saveCat } from "@/lib/paws/profile/save-cat";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

async function readMember(request: Request) {
  const user = await readRequestUser(request);
  return user === undefined || user.isAnonymous ? undefined : user;
}

export async function GET(request: Request) {
  const member = await readMember(request);
  if (member === undefined) {
    return Response.json({ kind: "signInRequired" } satisfies GetCatResponse, {
      status: 401,
    });
  }
  const response = await withPawsSession({
    user: member,
    work: async (sql): Promise<GetCatResponse> => {
      const cat = await readSavedCat({ userId: member.userId, sql });
      return cat === undefined ? { kind: "none" } : { kind: "found", cat };
    },
  });
  return response === undefined
    ? Response.json({ kind: "signInRequired" } satisfies GetCatResponse, {
        status: 401,
      })
    : Response.json(response);
}

export async function PUT(request: Request) {
  const member = await readMember(request);
  if (member === undefined) {
    return Response.json({ kind: "signInRequired" } satisfies PutCatResponse, {
      status: 401,
    });
  }
  const body: unknown = await request.json().catch(() => undefined);
  const look =
    typeof body === "object" && body !== null && "look" in body
      ? parseCatLook(body.look)
      : undefined;
  const voice =
    typeof body === "object" && body !== null && "voice" in body
      ? parseVoiceSettings(body.voice)
      : undefined;
  if (look === undefined || voice === undefined) {
    return Response.json({ kind: "invalid" } satisfies PutCatResponse, {
      status: 400,
    });
  }
  const cat = await withPawsSession({
    user: member,
    work: (sql) =>
      saveCat({
        sql,
        userId: member.userId,
        cat: { look, voice },
      }),
  });
  if (cat === undefined)
    return Response.json({ kind: "signInRequired" } satisfies PutCatResponse, {
      status: 401,
    });
  return Response.json({ kind: "saved", cat } satisfies PutCatResponse);
}
