import next from "next";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, it } from "node:test";
import { parse } from "node-html-parser";

import fixture from "./legacy-posts.json" with { type: "json" };

const site = "https://liyuxuan.dev";
const paths = fixture.posts.map((post) => post.path);
const tags = [...new Set(fixture.posts.flatMap((post) => post.tags))];
const app = next({ dev: false });
const server = createServer(app.getRequestHandler());

before(async () => {
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
});

after(async () => {
  await server[Symbol.asyncDispose]();
  await app.close();
});

async function readDocument(path: string) {
  const address = server.address();
  assert(address && typeof address !== "string");
  const response = await fetch(`http://127.0.0.1:${address.port}${path}`, {
    redirect: "error",
  });
  assert.equal(response.status, 200, path);
  return parse(await response.text());
}

async function readPage(path: string) {
  const page = await readDocument(path);
  const canonical = page.querySelectorAll("link[rel=canonical]");
  assert.deepEqual(
    canonical.map((link) => link.attributes.href),
    [site + path]
  );
  return page;
}

it("keeps the portfolio navigation reachable from the archive", async () => {
  const archive = await readPage("/posts");
  for (const [path, label] of Object.entries(fixture.navigation)) {
    assert.equal(archive.querySelector(`nav a[href="${path}"]`)?.text, label);
    await readPage(path);
  }
});

for (const post of fixture.posts) {
  it(`preserves the article at ${post.path}`, async () => {
    const page = await readPage(post.path);
    const article = page.querySelector("article");
    assert(article);
    assert.equal(article.querySelector("h1")?.text, post.title);
    const date = article.querySelector("time")?.getAttribute("datetime");
    assert.equal(date?.slice(0, 10), post.date);
    assert(article.querySelector("#top"));
    const paragraphs = article
      .querySelectorAll("p,li")
      .map((node) => node.text);
    const body = paragraphs.join(" ").replace(/\s+/g, " ").trim();
    const links = article.querySelectorAll("p a").map((a) => a.attributes.href);
    const images = article.querySelectorAll("img");
    const alt = images.map((img) => img.attributes.alt);
    const digest = createHash("sha256")
      .update(JSON.stringify({ body, links, alt }))
      .digest("hex");
    assert.equal(digest, post.bodySha256);
    const anchors = article.querySelectorAll("h2 a[id], h3 a[id]");
    const headings = anchors.map(
      (a) => `${a.parentNode?.localName}#${a.id} ${a.text}`
    );
    assert.deepEqual(headings, post.headings);
    const sources = images.map((img) => img.attributes.src);
    assert.deepEqual(sources, post.images);
    for (const tag of post.tags) {
      assert.equal(article.querySelector(`a[href="/tags/${tag}"]`)?.text, tag);
    }
  });
}

it("links to every legacy tag from the tag index", async () => {
  const page = await readPage("/tags");
  for (const tag of tags) {
    assert.equal(page.querySelector(`a[href="/tags/${tag}"]`)?.text, tag);
  }
});

for (const tag of [undefined, ...tags]) {
  const path = tag ? `/tags/${tag}` : "/posts";
  it(`lists the matching legacy articles newest first on ${path}`, async () => {
    const page = await readPage(path);
    const links = page.querySelectorAll('article a[href^="/posts/"]');
    const legacy = links.filter((link) => paths.includes(link.attributes.href));
    const matching = fixture.posts.filter((p) => !tag || p.tags.includes(tag));
    assert.deepEqual(
      legacy.map((a) => ({ path: a.attributes.href, title: a.text })),
      matching.map((post) => ({ path: post.path, title: post.title }))
    );
  });
}

it("includes each canonical blog URL once in the sitemap", async () => {
  const sitemap = await readDocument("/sitemap.xml");
  const urls = sitemap.querySelectorAll("urlset loc").map((loc) => loc.text);
  const tagPaths = tags.map((tag) => `/tags/${tag}`);
  for (const path of ["/posts", "/tags", ...paths, ...tagPaths]) {
    assert.equal(urls.filter((url) => url === site + path).length, 1, path);
  }
});
