import assert from "node:assert/strict";
import { test } from "node:test";

import { readAccessTokenSessionId } from "./read-access-token-session-id";

function encodeToken(payload: object) {
  return `header.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.signature`;
}

test("identifies the same session after an access token refresh", () => {
  const id = "901b0a0b-adea-4f21-9f1d-1dec813c6048";
  for (const exp of [1796000000, 1796003600])
    assert.equal(
      readAccessTokenSessionId(encodeToken({ session_id: id, exp })),
      id
    );
});

test("rejects absent and malformed session claims", () => {
  for (const token of [
    "not-a-token",
    "header.!!!.signature",
    encodeToken({}),
    encodeToken({ session_id: null }),
    encodeToken({ session_id: "unrecognizable" }),
  ]) {
    assert.equal(readAccessTokenSessionId(token), undefined);
  }
});
