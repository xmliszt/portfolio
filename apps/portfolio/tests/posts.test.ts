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
  await once(server.listen(0, "127.0.0.1"), "listening");
});

after(async () => {
  await server[Symbol.asyncDispose]();
  await app.close();
});

async function readDocument(path: string) {
  const address = server.address();
  assert(address && typeof address !== "string");
  const url = `http://127.0.0.1:${address.port}${path}`;
  const response = await fetch(url, { redirect: "error" });
  assert.equal(response.status, 200, path);
  return parse(await response.text());
}

async function readPage(path: string) {
  const page = await readDocument(path);
  const canonical = page.querySelectorAll("link[rel=canonical]");
  assert.equal(canonical.length, 1);
  assert.equal(canonical.at(0)?.attributes.href, site + path);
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
    const article = (await readPage(post.path)).querySelector("article");
    assert(article);
    assert.equal(article.querySelector("h1")?.text, post.title);
    const date = article.querySelector("time")?.getAttribute("datetime");
    assert.equal(date?.slice(0, 10), post.date);
    assert(article.querySelector("#top"));
    const text = article.querySelectorAll("p,li").map((node) => node.text);
    const body = text.join(" ").replace(/\s+/g, " ").trim();
    const links = article.querySelectorAll("p a").map((a) => a.attributes.href);
    const images = article.querySelectorAll("img");
    const alt = images.map((img) => img.attributes.alt);
    const content = JSON.stringify({ body, links, alt });
    const digest = createHash("sha256").update(content).digest("hex");
    assert.equal(digest, post.bodySha256);
    const headings = article.querySelectorAll("h2,h3").map((heading) => {
      const anchor = heading.querySelector("a[id]");
      assert(anchor);
      anchor.remove();
      assert.equal(heading.text, anchor.text);
      return `${heading.localName}#${anchor.id} ${heading.text}`;
    });
    assert.deepEqual(headings, post.headings);
    for (const h2 of article.querySelectorAll("h2")) {
      assert(h2.querySelector('a[href="#top"]'));
    }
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
    const actual = legacy.map((a) => a.attributes.href);
    const expected = matching.map((post) => post.path);
    assert.deepEqual(actual, expected);
    for (const post of matching) {
      const link = page.querySelector(`article a[href="${post.path}"]`);
      assert.equal(link?.text, post.title);
      const card = link?.closest("article");
      assert(card);
      for (const tag of post.tags) {
        assert.equal(card.querySelector(`a[href="/tags/${tag}"]`)?.text, tag);
      }
    }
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
