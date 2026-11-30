import type { ChatResponse } from "@/lib/paws/chat/chat-api-types";
import { createChatDependencies } from "@/lib/paws/chat/create-chat-dependencies";
import { createChatPipeline } from "@/lib/paws/chat/create-chat-pipeline";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

const STATUS = {
  sent: 200,
  tooFast: 429,
  notPlaying: 403,
  signInRequired: 401,
  invalid: 400,
  failed: 500,
} satisfies { [kind in ChatResponse["kind"]]: number };

export async function POST(request: Request) {
  const user = await readRequestUser(request);
  const body: unknown = await request.json().catch(() => undefined);
  if (user === undefined || user.isAnonymous)
    return respond({ kind: "signInRequired" });
  try {
    const result = await withPawsSession({
      user,
      work: (transaction) =>
        createChatPipeline(createChatDependencies(transaction)).sendChat({
          user,
          body,
        }),
    });
    return respond(result ?? { kind: "signInRequired" });
  } catch {
    return respond({ kind: "failed" });
  }
}

function respond(body: ChatResponse) {
  return Response.json(body, {
    status: STATUS[body.kind],
    headers: { "Cache-Control": "no-store" },
  });
}
