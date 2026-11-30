import { type NextRequest, NextResponse } from "next/server";

import { getCcOwner } from "@/lib/cc/auth/get-cc-owner";
import { getCcRequestOrigin } from "@/lib/cc/get-cc-request-origin";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { exchangeThreadsCode } from "@/lib/cc/threads/exchange-threads-code";
import { getThreadsApp } from "@/lib/cc/threads/get-threads-app";
import {
  THREADS_CALLBACK_PATH,
  THREADS_STATE_COOKIE,
} from "@/lib/cc/threads/threads-api";

export async function GET(request: NextRequest) {
  if ((await getCcOwner()) === undefined) {
    return new Response("Unauthorized", { status: 401 });
  }
  const app = getThreadsApp();
  if (app === undefined) {
    return new Response("Threads is not set up", { status: 404 });
  }
  const params = request.nextUrl.searchParams;
  const state = params.get("state");
  const expectedState = request.cookies.get(THREADS_STATE_COOKIE)?.value;
  if (
    state === null ||
    expectedState === undefined ||
    state !== expectedState
  ) {
    return new Response("The sign-in link expired. Connect Threads again.", {
      status: 400,
    });
  }
  const code = params.get("code");
  if (code === null) {
    return new Response(
      `Threads did not connect: ${params.get("error_description") ?? params.get("error") ?? "no code"}`,
      { status: 400 }
    );
  }

  const now = new Date();
  const exchanged = await exchangeThreadsCode({
    appId: app.appId,
    appSecret: app.appSecret,
    code,
    redirectUri: new URL(THREADS_CALLBACK_PATH, getCcRequestOrigin(request))
      .href,
    now,
  });
  if (exchanged.kind === "error") {
    return new Response(`Threads did not connect: ${exchanged.message}`, {
      status: 502,
    });
  }
  const sql = getCcDatabase();
  await sql`
    insert into command_center.integrations (provider, access_token, user_id, username, expires_at, updated_at)
    values ('threads', ${exchanged.data.accessToken}, ${exchanged.data.userId}, ${exchanged.data.username ?? null}, ${exchanged.data.expiresAt.toISOString()}, ${now.toISOString()})
    on conflict (provider) do update
    set access_token = excluded.access_token, user_id = excluded.user_id, username = excluded.username, expires_at = excluded.expires_at, updated_at = excluded.updated_at
  `;

  const response = NextResponse.redirect(
    new URL("/settings", getCcRequestOrigin(request))
  );
  response.cookies.delete({
    name: THREADS_STATE_COOKIE,
    path: "/api/cc/threads",
  });
  return response;
}
