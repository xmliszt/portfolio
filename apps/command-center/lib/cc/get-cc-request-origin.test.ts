import assert from "node:assert/strict";
import { test } from "node:test";

import { getCcAuthOrigin } from "./auth/get-cc-auth-origin";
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

test("allows OAuth redirects only on Command Center and its deployment hosts", (t) => {
  const changeEnv = (key: string, value: string) => {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  };
  changeEnv("NODE_ENV", "production");
  changeEnv("VERCEL_URL", "command-center-build.vercel.app");
  changeEnv("VERCEL_BRANCH_URL", "command-center-branch.vercel.app");
  changeEnv("VERCEL_PROJECT_PRODUCTION_URL", "command-center.vercel.app");

  const nextUrl = new URL("https://localhost:3000/api/cc/auth/google");
  for (const host of [
    "cc.liyuxuan.dev",
    "command-center-build.vercel.app",
    "command-center-branch.vercel.app",
    "command-center.vercel.app",
  ]) {
    assert.equal(
      getCcAuthOrigin({ headers: new Headers({ host }), nextUrl }),
      `https://${host}`
    );
  }
  for (const host of [
    "command-center-build.vercel.app.example.com",
    "cc.liyuxuan.dev:444",
    "localhost",
    "example.com",
  ]) {
    assert.equal(
      getCcAuthOrigin({ headers: new Headers({ host }), nextUrl }),
      undefined
    );
  }
});
