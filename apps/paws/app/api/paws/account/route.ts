import type { DeleteAccountResponse } from "@/lib/paws/account-api-types";
import { getPawsDatabase } from "@/lib/paws/get-paws-database";
import { readRequestUser } from "@/lib/paws/supabase/read-request-user";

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
    const sql = getPawsDatabase();
    await sql`select paws.delete_account_content(${user.userId}::uuid)`;
  } catch {
    return respond({ kind: "failed" }, 500);
  }
  return respond({ kind: "deleted" }, 200);
}
