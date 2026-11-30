import type { DeleteAccountResponse } from "@/lib/paws/account-api-types";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";
import { withPawsSession } from "@/lib/paws/supabase/with-paws-session";

export const dynamic = "force-dynamic";

function respond(body: DeleteAccountResponse, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function DELETE(request: Request) {
  const user = await readRequestUser(request);
  if (user === undefined || user.isAnonymous)
    return respond({ kind: "signInRequired" }, 401);
  try {
    const deleted = await withPawsSession({
      user,
      work: async (transaction) => {
        await transaction`select paws.delete_account_content(${user.userId}::uuid)`;
        return true;
      },
    });
    return deleted
      ? respond({ kind: "deleted" }, 200)
      : respond({ kind: "signInRequired" }, 401);
  } catch {
    return respond({ kind: "failed" }, 500);
  }
}
