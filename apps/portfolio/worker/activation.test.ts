import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";
import { runInNewContext } from "node:vm";

it("removes only revocable entries from runtime caches on activation", async () => {
  const build = readFileSync(".next/BUILD_ID", "utf8").trim();
  const worker = `worker-${build}.js`;
  assert.ok(readFileSync("public/sw.js", "utf8").includes(worker));

  const origin = "https://liyuxuan.dev";
  const entries = {
    others: ["/about", "/studio?_rsc=1", "/posts/one"],
    "static-image-assets": ["/media/photo.jpg", "/profile/avatar.jpg"],
    unrelated: ["/studio"],
  };
  const pending: Promise<void>[] = [];
  const scope = new EventTarget();
  runInNewContext(readFileSync(`public/${worker}`, "utf8"), {
    URL,
    self: Object.assign(scope, { location: { origin } }),
    caches: {
      keys: () => Object.keys(entries),
      open: (name: keyof typeof entries) => ({
        keys: () => entries[name].map((path) => new Request(origin + path)),
        delete(request: Request, options: CacheQueryOptions) {
          assert.equal(options.ignoreVary, true);
          entries[name] = entries[name].filter(
            (path) => origin + path !== request.url
          );
        },
      }),
    },
  });

  scope.dispatchEvent(
    Object.assign(new Event("activate"), {
      waitUntil: (task: Promise<void>) => pending.push(task),
    })
  );
  assert.ok(pending.length);
  await Promise.all(pending);
  assert.deepEqual(entries, {
    others: ["/about"],
    "static-image-assets": ["/profile/avatar.jpg"],
    unrelated: ["/studio"],
  });
});
