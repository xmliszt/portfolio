import assert from "node:assert/strict";
import { test } from "node:test";

import { requestUniPost } from "./request-unipost";

test("unwraps the accepted publishing response and sends the attempt key", async (t) => {
  const previous = process.env.CC_UNIPOST_API_KEY;
  process.env.CC_UNIPOST_API_KEY = "local-test-key";
  t.after(() => {
    if (previous === undefined) delete process.env.CC_UNIPOST_API_KEY;
    else process.env.CC_UNIPOST_API_KEY = previous;
  });
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.unipost.dev/v1/posts");
    assert.equal(init.method, "POST");
    assert.equal(
      new Headers(init.headers).get("Idempotency-Key"),
      "post:attempt"
    );
    return Response.json(
      { data: { id: "submission_1", status: "queued" }, request_id: "req_1" },
      { status: 202 }
    );
  });
  assert.deepEqual(
    await requestUniPost({
      path: "/posts",
      body: { caption: "Test post" },
      idempotencyKey: "post:attempt",
    }),
    { kind: "ok", data: { id: "submission_1", status: "queued" } }
  );
});
