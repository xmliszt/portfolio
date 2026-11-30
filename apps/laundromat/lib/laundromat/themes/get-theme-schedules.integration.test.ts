import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";

const connectionString = process.env.LAUNDROMAT_TEST_DATABASE_URL;

test(
  "a locked theme read releases the single connection after its fallback",
  { skip: !connectionString, timeout: 12_000 },
  async () => {
    assert.ok(connectionString);
    assert.ok(
      ["localhost", "127.0.0.1", "[::1]"].includes(
        new URL(connectionString).hostname
      )
    );
    process.env.APP_DATABASE_URL = connectionString;
    const { createAppDatabase } = await import(
      "@portfolio/shared/create-app-database"
    );
    const { getLaundromatDatabase } = await import(
      "../supabase/get-laundromat-database"
    );
    const { getThemeSchedules } = await import("./get-theme-schedules");
    const client = getLaundromatDatabase();
    assert.ok(client);
    const locker = createAppDatabase(connectionString);
    const lockEvents = new EventEmitter();
    const acquired = once(lockEvents, "acquired");
    const released = once(lockEvents, "released");
    const timer = new AbortController();

    try {
      const [before] = await client`
        select pg_backend_pid() as pid, current_setting('statement_timeout') as timeout
      `;
      assert.ok((await getThemeSchedules()).length > 0);

      const locked = locker.begin(async (transaction) => {
        await transaction`lock table laundro_cafe.theme_schedules in access exclusive mode`;
        lockEvents.emit("acquired");
        await released;
      });
      try {
        await Promise.race([acquired, locked]);
        const startedMs = performance.now();
        assert.deepEqual(await getThemeSchedules(), []);
        const elapsedMs = performance.now() - startedMs;
        assert.ok(
          elapsedMs >= 2_700 && elapsedMs < 4_500,
          `Fallback took ${elapsedMs}ms`
        );

        const [after] = await Promise.race([
          client`select pg_backend_pid() as pid, current_setting('statement_timeout') as timeout`,
          setTimeout(1_500, [], { signal: timer.signal }),
        ]);
        assert.deepEqual(
          after,
          before,
          "The same pooled connection should recover while the lock is held"
        );
      } finally {
        timer.abort();
        lockEvents.emit("released");
        await locked;
      }

      assert.ok((await getThemeSchedules()).length > 0);
    } finally {
      await Promise.all([client.end(), locker.end()]);
    }
  }
);
