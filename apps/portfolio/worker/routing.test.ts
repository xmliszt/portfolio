import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";
import { setImmediate } from "node:timers/promises";
import { createContext, runInContext } from "node:vm";

it("fetches protected requests without caching before matching public routes", async () => {
  const location = new URL("https://liyuxuan.dev/sw.js");
  const scope = new EventTarget();
  const requests: Request[] = [];
  const context = createContext({
    URL,
    Request,
    Response,
    Headers,
    FetchEvent: Event,
    location,
    origin: location.origin,
    registration: { scope: location.origin + "/" },
    addEventListener: scope.addEventListener.bind(scope),
    skipWaiting() {},
    fetch(request: Request) {
      requests.push(request);
      return Promise.resolve(new Response("online"));
    },
    importScripts,
  });
  function importScripts(script: string) {
    const path = new URL(script, location).pathname;
    runInContext(readFileSync("public" + path, "utf8"), context);
  }
  context.self = context;
  importScripts("/sw.js");
  await setImmediate();

  const paths = [
    "/studio?_rsc=1",
    "/api/preview",
    "/media/clip.mp4",
    "/_next/image?url=%2Fmedia%2Fa.jpg",
    "https://example.supabase.co/storage/v1/object/drafts/secret.jpg",
  ];
  for (const path of paths) {
    const pending: Promise<Response>[] = [];
    scope.dispatchEvent(
      Object.assign(new Event("fetch"), {
        request: new Request(new URL(path, location)),
        respondWith: (task: Promise<Response>) => pending.push(task),
        waitUntil() {},
      })
    );
    const response = await Promise.all(pending);
    assert.equal(await response.at(0)?.text(), "online");
  }
  assert.deepEqual(
    requests.map((request) => [request.url, request.cache]),
    paths.map((path) => [new URL(path, location).href, "no-store"])
  );
});
