import next from "next";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { it } from "node:test";

it("exchanges a studio login and signs out the current device", async (t) => {
  const app = next({ dev: false });
  const handle = app.getRequestHandler();
  const user = { id: "00000000-0000-4000-8000-000000000001" };
  const data = { user, access_token: "a", refresh_token: "r", expires_in: 600 };
  const logout = t.mock.fn();
  const owner = user.id;
  const server = createServer((req, res) => {
    if (req.url === "/auth/v1/token?grant_type=pkce") {
      res.end(JSON.stringify(data));
    } else if (req.url === "/auth/v1/user") {
      if (user.id) res.end(JSON.stringify(user));
      else res.writeHead(401).end('{"error_code":"session_not_found"}');
    } else if (req.url === "/auth/v1/logout?scope=local") {
      logout();
      res.writeHead(logout.mock.callCount() === 1 ? 400 : 204).end();
    } else {
      return handle(req, res);
    }
  });
  t.after(() => app.close());
  t.after(() => server[Symbol.asyncDispose]());
  await once(server.listen(0, "127.0.0.1"), "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  const origin = `http://127.0.0.1:${address.port}`;
  await app.prepare();
  const studio = origin + "/studio";
  const url = studio + "/auth?next=https://other.example";
  const code = url + "&code=test";
  delete process.env.PORTFOLIO_STUDIO_ORIGIN;
  assert.equal((await fetch(studio)).status, 404);
  const missing = await fetch(studio + "/missing/page?_rsc=test");
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), "");
  assert.match(missing.headers.get("cache-control") ?? "", /no-store/);
  assert.match(missing.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.equal((await fetch(code)).status, 400);
  Object.assign(process.env, {
    PORTFOLIO_STUDIO_ORIGIN: origin,
    PORTFOLIO_OWNER_ID: user.id,
    PORTFOLIO_SUPABASE_URL: origin,
    PORTFOLIO_SUPABASE_PUBLISHABLE_KEY: "fixture",
  });
  const post = { method: "POST", redirect: "manual" } satisfies RequestInit;
  const guest = await fetch(studio);
  assert.equal(guest.status, 401);
  const loginPage = await guest.text();
  assert.match(loginPage, /action="\/studio\/auth"/);
  assert.doesNotMatch(loginPage, /\/studio\/logout/);
  assert.equal((await fetch(url, post)).status, 403);
  assert.equal((await fetch(url)).status, 400);
  const login = await fetch(url, { ...post, headers: { origin } });
  assert.equal(login.status, 303);
  const params = new URL(login.headers.get("location") ?? "").searchParams;
  assert.equal(params.get("redirect_to"), studio + "/auth");
  assert.equal(params.get("provider"), "google");

  function cookies(response: Response) {
    return response.headers
      .getSetCookie()
      .map((value) => value.split(";").at(0))
      .join("; ");
  }
  const verifier = {
    headers: { cookie: cookies(login) },
    redirect: "manual",
  } satisfies RequestInit;
  user.id = "other";
  const denied = await fetch(code, verifier);
  assert.equal(denied.status, 403);
  assert.equal(cookies(denied), "");
  user.id = owner;
  const callback = await fetch(code, verifier);
  assert.equal(callback.headers.get("location"), studio);
  assert.match(callback.headers.get("cache-control") ?? "", /no-store/);
  const cookie = cookies(callback);
  assert.equal((await fetch(code, { headers: { cookie } })).status, 403);
  assert.match(cookie, /portfolio-studio=/);
  const page = () => fetch(studio, { headers: { cookie } });
  const exit = () =>
    fetch(studio + "/logout", { ...post, headers: { origin, cookie } });
  const home = await page();
  assert.equal(home.status, 200);
  const ownerPage = await home.text();
  assert.match(ownerPage, /action="\/studio\/logout"/);
  assert(!ownerPage.includes(owner));
  for (const response of [guest, home]) {
    assert.match(
      response.headers.get("cache-control") ?? "",
      /private, no-store/
    );
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
  }
  for (const html of [loginPage, ownerPage]) {
    assert.match(html, /<title>Writing studio<\/title>/);
    assert.doesNotMatch(html, /<script|<audio|<footer|<nav|<iframe/i);
  }
  assert.equal((await fetch(studio + "/logout", post)).status, 403);
  user.id = "other";
  assert.equal((await page()).status, 401);
  assert.equal((await exit()).status, 403);
  user.id = "";
  assert.match(cookies(await page()), /portfolio-studio=($|;)/);
  assert.match(cookies(await exit()), /portfolio-studio=($|;)/);
  assert.equal(logout.mock.callCount(), 0);
  user.id = owner;
  for (const expected of [502, 303]) {
    const result = await exit();
    assert.equal(result.status, expected);
    assert.match(result.headers.get("set-cookie") ?? "", /Max-Age=0/i);
  }
  assert.equal(logout.mock.callCount(), 2);
});
