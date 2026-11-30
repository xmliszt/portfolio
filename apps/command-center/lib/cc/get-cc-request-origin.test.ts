import assert from "node:assert/strict";
import { test } from "node:test";

import { getCcRequestOrigin } from "./get-cc-request-origin";

test("uses the deployment host and the request protocol", () => {
  const nextUrl = new URL("https://localhost:3000/api/cc/threads/connect");
  for (const host of ["cc.liyuxuan.dev", "command-center-preview.vercel.app"]) {
    assert.equal(
      getCcRequestOrigin({ headers: new Headers({ host }), nextUrl }),
      `https://${host}`
    );
  }
});

test("preserves local ports and IPv6 addresses", () => {
  assert.equal(
    getCcRequestOrigin({
      headers: new Headers({ host: "[::1]:3001" }),
      nextUrl: new URL("http://localhost:3000/"),
    }),
    "http://[::1]:3001"
  );
});

test("falls back to the Next origin when the host is absent or invalid", () => {
  const nextUrl = new URL("http://localhost:3000/");
  for (const headers of [
    new Headers(),
    new Headers({ host: "other.test@localhost" }),
  ]) {
    assert.equal(getCcRequestOrigin({ headers, nextUrl }), nextUrl.origin);
  }
});
