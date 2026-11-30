import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { CC_ASSETS_BUCKET } from "@/lib/cc/post-asset";

type WorkerSession = {
  access_token: string | null;
  refresh_token: string;
  expires_at: string | null;
};

export async function getCcWorkerStorage() {
  const url = process.env.SUPABASE_DB_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const token = await getCcDatabase().begin(async (sql) => {
    const [current] = await sql<WorkerSession[]>`
      select access_token, refresh_token, expires_at
      from command_center.storage_worker_session
      where id = true
      for update
    `;
    if (current === undefined) {
      throw new Error("Command Center background asset access is not set up.");
    }
    if (
      current.access_token !== null &&
      current.expires_at !== null &&
      Date.parse(current.expires_at) > Date.now() + 60_000
    ) {
      return current.access_token;
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, signal: AbortSignal.timeout(10_000) }),
      },
    });
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: current.refresh_token,
    });
    const session = data.session;
    if (
      error ||
      data.user?.app_metadata.cc_storage_worker !== true ||
      !session?.access_token ||
      !session.refresh_token ||
      session.expires_at === undefined ||
      !Number.isFinite(session.expires_at) ||
      session.expires_at * 1000 <= Date.now()
    ) {
      throw new Error(
        "Command Center background asset access could not be refreshed."
      );
    }
    await sql`
      update command_center.storage_worker_session
      set access_token = ${session.access_token},
          refresh_token = ${session.refresh_token},
          expires_at = ${new Date(session.expires_at * 1000)}
      where id = true
    `;
    return session.access_token;
  });

  const supabase = createClient(url, key, { accessToken: async () => token });
  return supabase.storage.from(CC_ASSETS_BUCKET);
}
