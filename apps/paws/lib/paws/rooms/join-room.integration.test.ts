import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { promisify } from "node:util";
import { Worker } from "node:worker_threads";

const runDocker = promisify(execFile);
const appRoot = new URL("../../../", import.meta.url);
const authUsers = [randomUUID(), randomUUID()];
const tokens = authUsers.map((userId) => {
  const claims = Buffer.from(JSON.stringify({ session_id: randomUUID() }));
  return { token: `fixture.${claims.toString("base64url")}.fixture`, userId };
});

const schema = `
  create schema paws;
  create table paws.room_members (
    user_id uuid not null, room_id text not null, role text not null,
    joined_at timestamptz not null default now(), last_seen_at timestamptz not null,
    primary key (room_id, user_id)
  );
  create table paws.room_joins (user_id uuid not null, created_at timestamptz not null);
  create function paws.lock_account(user_id uuid) returns void language sql as $$
    select pg_advisory_xact_lock(hashtextextended('paws.account:' || $1::text, 0));
  $$;
  create function paws.is_session_revoked(user_id uuid, session_id uuid)
  returns boolean language sql as $$ select false; $$;
  create function paws.pause_room_join() returns trigger language plpgsql as $$
    begin
      perform pg_advisory_xact_lock(16875, 813);
      return new;
    end;
  $$;
  create trigger pause_room_join before insert on paws.room_joins
    for each row execute function paws.pause_room_join();
`;

const workerSource = `
  import { parentPort, workerData } from "node:worker_threads";
  const { POST } = await import(workerData);
  parentPort.on("message", async ({ token, roomId }) => {
    try {
      const response = await POST(new Request("http://localhost/api/paws/rooms/join", {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, wantsToPlay: true }),
      }));
      parentPort.postMessage({ status: response.status, body: await response.json() });
    } catch (error) {
      parentPort.postMessage({ error: String(error) });
    }
  });
`;

async function waitUntil(condition: () => Promise<boolean>) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await condition()) return;
    await setTimeout(50);
  }
  assert.fail("The expected fixture database locks were not reached.");
}

test("serializes last-slot joins and simultaneous moves across two database connections", {
  skip: process.env.PAWS_ROOM_INTEGRATION !== "1",
  timeout: 30_000,
}, async (t) => {
  const container = `paws-room-test-${randomUUID()}`;
  await runDocker("docker", [
    "run", "--rm", "--detach", "--name", container,
    "-e", "POSTGRES_HOST_AUTH_METHOD=trust", "-p", "127.0.0.1::5432", "postgres:17-alpine",
  ]);
  t.after(async () => { await runDocker("docker", ["stop", container]); });
  const psql = ["exec", container, "psql", "-X", "-At", "-U", "postgres", "-v", "ON_ERROR_STOP=1"];
  async function query(sql: string) {
    const { stdout } = await runDocker("docker", [...psql, "-c", sql]);
    return stdout.trim();
  }
  await waitUntil(async () => {
    try {
      await runDocker("docker", ["exec", container, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]);
      return true;
    } catch {
      return false;
    }
  });
  await query(schema);
  await query(`
    insert into paws.room_members (user_id, room_id, role, last_seen_at)
    select gen_random_uuid(), 'last-slot', 'player', now() from generate_series(1, 7)
  `);

  const auth = createServer((request, response) => {
    const user = tokens.find(({ token }) => request.headers.authorization === `Bearer ${token}`);
    response.setHeader("Content-Type", "application/json");
    if (!user || request.url !== "/auth/v1/user") {
      response.writeHead(401).end("{}");
      return;
    }
    response.end(JSON.stringify({ id: user.userId }));
  }).listen(0, "127.0.0.1");
  t.after(() => auth.close());
  await once(auth, "listening");
  const address = auth.address();
  assert.ok(address && typeof address === "object");
  const { stdout } = await runDocker("docker", ["port", container, "5432/tcp"]);
  const port = stdout.trim().split(":").at(-1);
  assert.match(port ?? "", /^\d+$/);
  const workers = authUsers.map(() => new Worker(workerSource, {
    eval: true,
    execArgv: [
      "--conditions=react-server",
      "--import", new URL("lib/paws/testing/register-ts-resolution.mjs", appRoot).href,
    ],
    env: {
      ...process.env,
      APP_DATABASE_URL: `postgres://postgres@127.0.0.1:${port}/postgres`,
      NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${address.port}`,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "room-test-fixture",
    },
    workerData: new URL("app/api/paws/rooms/join/route.ts", appRoot).href,
  }));
  t.after(async () => { await Promise.all(workers.map((worker) => worker.terminate())); });

  async function joinConcurrently(joins: { roomId: string; token: string }[]) {
    const gate = spawn("docker", [
      "exec", "-i", container, "psql", "-X", "-At", "-U", "postgres",
    ]);
    const gateExited = once(gate, "exit");
    gate.stdin.write("select pg_advisory_lock(16875, 813);\n");
    let responses: Promise<unknown[][]> | undefined;
    try {
      await waitUntil(async () =>
        (await query("select count(*) from pg_locks where locktype = 'advisory' and classid = 16875 and objid = 813 and granted")) === "1"
      );
      responses = Promise.all(workers.map((worker, index) => {
        const answer = once(worker, "message");
        worker.postMessage(joins.at(index));
        return answer;
      }));
      await waitUntil(async () =>
        (await query("select count(*) from pg_stat_activity where wait_event = 'advisory'")) === "2"
      );
    } finally {
      gate.stdin.end();
      await gateExited;
    }
    assert.ok(responses);
    return (await responses).map(([response]) => {
      assert.ok(typeof response === "object" && response !== null);
      assert.ok("status" in response && "body" in response, JSON.stringify(response));
      assert.equal(response.status, 200, JSON.stringify(response));
      assert.ok(typeof response.body === "object" && response.body !== null);
      assert.ok("kind" in response.body && "roomId" in response.body);
      assert.equal(response.body.kind, "joined");
      assert.equal(typeof response.body.roomId, "string");
      return response.body.roomId;
    });
  }

  const arrivals = await joinConcurrently(tokens.map(({ token }) => ({ token, roomId: "last-slot" })));
  assert.equal(arrivals.filter((roomId) => roomId === "last-slot").length, 1);
  assert.equal(await query("select count(*) from paws.room_members where room_id = 'last-slot'"), "8");

  const first = tokens.at(0);
  assert.ok(first);
  const moves = await joinConcurrently(["move-one", "move-two"].map((roomId) => ({ roomId, token: first.token })));
  assert.deepEqual(new Set(moves), new Set(["move-one", "move-two"]));
  assert.equal(await query(`select count(*) from paws.room_members where user_id = '${first.userId}'`), "1");
});
