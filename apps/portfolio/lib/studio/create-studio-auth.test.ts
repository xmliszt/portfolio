import { NextRequest, NextResponse } from "next/server.js";
import assert from "node:assert/strict";
import { beforeEach, it } from "node:test";

import { createStudioAuth } from "./create-studio-auth.ts";

const origin = "https://studio.example";
const config = {
  PORTFOLIO_STUDIO_ORIGIN: origin,
  PORTFOLIO_OWNER_ID: "00000000-0000-4000-8000-000000000001",
  PORTFOLIO_SUPABASE_URL: "https://auth.example",
  PORTFOLIO_SUPABASE_PUBLISHABLE_KEY: "fixture",
};
beforeEach(() => {
  Object.assign(process.env, config);
});

function studio(headers: { [key: string]: string }) {
  const target = process.env.PORTFOLIO_STUDIO_ORIGIN ?? origin;
  const request = new NextRequest(target, {
    method: "POST",
    headers: { host: "studio.example", ...headers },
  });
  return createStudioAuth(request);
}

for (const key of Object.keys(config)) {
  it(`disables studio access without ${key}`, () => {
    delete process.env[key];
    assert.equal(studio({ origin }), undefined);
  });
}

it("rejects a forged request host", () => {
  assert.equal(studio({ origin, host: "other.example" }), undefined);
});

it("rejects insecure remote origins", () => {
  process.env.PORTFOLIO_STUDIO_ORIGIN = "http://studio.example";
  assert.equal(studio({ origin: "http://studio.example" }), undefined);
});

for (const source of [undefined, "null", origin + ".other.example"]) {
  it(`rejects writes with origin ${source}`, () => {
    assert.equal(studio(source ? { origin: source } : {}), undefined);
  });
}

it("checks the user with Supabase again after the account changes", async (t) => {
  const client = studio({ origin });
  assert(client);
  const user = { id: config.PORTFOLIO_OWNER_ID };
  const check = t.mock.method(client.auth, "getUser", async () => ({
    data: { user },
  }));
  assert.equal((await client.getOwner())?.id, user.id);
  user.id = "other";
  assert.equal(await client.getOwner(), undefined);
  assert.equal(check.mock.callCount(), 2);
});

it("withholds new cookies on denial and sign-out", async () => {
  const client = studio({ origin });
  assert(client);
  await client.auth.signInWithOAuth({ provider: "google" });
  const response = new NextResponse(null, { status: 403 });
  assert.equal(client.withCookies({ response }).cookies.getAll().length, 0);
  const logout = { response: new NextResponse(), clear: true };
  assert.equal(client.withCookies(logout).cookies.getAll().length, 0);
});
