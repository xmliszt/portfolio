import assert from "node:assert/strict";
import { test } from "node:test";

import { getFreepostAccount } from "./get-freepost-account";

type TestContext = Parameters<NonNullable<Parameters<typeof test>[0]>>[0];

const account = {
  id: "xiaohongshu-test",
  externalId: "test-user",
  platform: "xiaohongshu",
  status: "ACTIVE",
  canPublishNow: true,
  nextAllowedPublishAt: null,
};

function mockAccount(options: {
  context: TestContext;
  runtime: { [key: string]: unknown };
  accountStatus?: string;
  canPublishNow?: boolean;
  runtimeStatus?: number;
}) {
  const previousEnvironment = process.env;
  process.env = { CC_FREEPOST_API_KEY: "test-key", NODE_ENV: "test" };
  options.context.after(() => {
    process.env = previousEnvironment;
  });
  return options.context.mock.method(
    globalThis,
    "fetch",
    async (url: string, init: RequestInit) => {
      assert.equal(init.method, "GET");
      assert.equal(
        new Headers(init.headers).get("Authorization"),
        "Bearer test-key"
      );
      if (url === "https://freepost.io/api/v1/accounts") {
        return Response.json({
          data: [
            {
              ...account,
              status: options.accountStatus ?? account.status,
              canPublishNow: options.canPublishNow ?? account.canPublishNow,
            },
          ],
        });
      }
      assert.equal(
        url,
        "https://freepost.io/api/v1/accounts/xiaohongshu-test/warmup"
      );
      return Response.json(
        {
          data: {
            platform: account.platform,
            accountId: account.id,
            ...options.runtime,
          },
        },
        { status: options.runtimeStatus ?? 200 }
      );
    }
  );
}

test("accepts a Free Desktop account when passive warm-up is unavailable", async (context) => {
  mockAccount({
    context,
    runtime: {
      environmentKind: "LOCAL_RUNNER",
      runnerOffline: false,
      executionAvailable: false,
      canRunNow: false,
      supportedEnvironment: false,
      riskPaused: true,
      accountStatus: "ACTIVE",
    },
  });
  const result = await getFreepostAccount();
  assert.equal(result.kind, "ok");
  assert.equal(result.account.runnerStatusReported, true);
});

test("accepts a Desktop account when runner status is unreported and immediate publishing is unavailable", async (context) => {
  mockAccount({
    context,
    canPublishNow: false,
    runtime: { environmentKind: "LOCAL_RUNNER", executionAvailable: false },
  });
  const result = await getFreepostAccount();
  assert.equal(result.kind, "ok");
  assert.equal(result.account.runnerStatusReported, false);
});

test("rejects a Desktop runner explicitly reported offline despite account and warm-up readiness", async (context) => {
  mockAccount({
    context,
    runtime: {
      environmentKind: "LOCAL_RUNNER",
      runnerOffline: true,
      executionAvailable: true,
      canRunNow: true,
    },
  });
  assert.deepEqual(await getFreepostAccount(), {
    kind: "error",
    message:
      "Freepost reports Desktop is offline. Open the app and check its connection.",
  });
});

test("rejects an active cloud browser even when it can publish now", async (context) => {
  mockAccount({
    context,
    runtime: { environmentKind: "BROWSER_PROFILE", executionAvailable: false },
  });
  assert.deepEqual(await getFreepostAccount(), {
    kind: "error",
    message:
      "This account uses Freepost Cloud Browser. Connect it in Freepost Desktop to schedule on the Free plan.",
  });
});

test("requires a confirmed Desktop environment", async (context) => {
  mockAccount({ context, runtime: { environmentKind: null } });
  assert.deepEqual(await getFreepostAccount(), {
    kind: "error",
    message:
      "Freepost did not confirm a Desktop connection for this account. Check the account in Freepost Desktop.",
  });
});

test("blocks scheduling when the runtime API is unavailable to the key", async (context) => {
  mockAccount({ context, runtime: {}, runtimeStatus: 403 });
  assert.deepEqual(await getFreepostAccount(), {
    kind: "error",
    message:
      "Could not verify the Freepost Desktop connection. Freepost returned HTTP 403.",
  });
});

test("uses publishing account status before checking Desktop", async (context) => {
  const fetch = mockAccount({
    context,
    accountStatus: "NEEDS_LOGIN",
    runtime: { environmentKind: "LOCAL_RUNNER", runnerOffline: false },
  });
  assert.equal((await getFreepostAccount()).kind, "error");
  assert.equal(fetch.mock.callCount(), 1);
});
