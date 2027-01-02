import assert from "node:assert/strict";
import { it } from "node:test";

import requiresNetwork from "./requires-network.js";

const site = "https://liyuxuan.dev";
const storage = "https://example.supabase.co/storage/v1";

for (const path of [
  "/studio",
  "/studio/article/edit?mode=preview&_rsc=xyz",
  "/%73tudio%2Fedit",
  "/preview?id=123",
  "/posts",
  "/posts/hello/opengraph-image.png",
  "/tags?sort=date",
  "/tags/design?_rsc=xyz",
  "/studio.rsc",
  "/posts.prefetch.rsc",
  "/tags.segments/_index.segment.rsc",
  "/_next/data/build/posts.json?lang=zh",
  "/_next/data/build/studio/edit.json",
  "/api/auth/session",
  "/api/preview/1",
  "/api/media/photo.jpg",
  "/api/newsletter/confirm?token=test",
  "/media/voice.mp3",
  "/media/film.mp4?download=1",
  "/_next/image?w=640&url=%2Fmedia%2Fprivate.jpg%3Fa%3Db",
  "/_next/image/?url=%2Fmedia%2Fprivate.jpg",
  "/studio//edit",
  "/%2fstudio/edit",
  `/_next/image?url=${encodeURIComponent(site + "/api/media/1")}`,
  "/_next/image?url=http://[",
  "/newsletter/confirm",
  "/subscribe",
  "/unsubscribe",
  "/auth/callback",
  "/rss.xml",
  "/feed.xml",
  "/sitemap.xml",
  `${storage}/object/sign/blog/photo.jpg?token=test`,
  `${storage}/object/drafts/secret.jpg`,
  `${storage}/render/image/authenticated/blog/photo.jpg`,
  `/_next/image?url=${encodeURIComponent(storage + "/object/sign/blog/photo.jpg")}`,
]) {
  it(`requires the network for ${path}`, () => {
    const url = new URL(path, site);
    assert.equal(
      requiresNetwork({ url, sameOrigin: url.origin === site }),
      true
    );
  });
}

for (const path of [
  "/about",
  "/playground/example?_rsc=123",
  "/studio-tour",
  "/postscript",
  "/_next/static/chunks/app/posts/page.js",
  "/_next/data/build/about.json",
  "/_next/image?url=%2Fprofile%2Favatar.jpg",
  "/api/faqs/joodle",
  "/api/alerts/joodle",
  "/api/prompts/joodle",
  "/api/changelogs/joodle/1.0",
  "https://example.org/posts/photo.jpg",
  `https://example.org/_next/image?url=${encodeURIComponent(storage + "/object/sign/blog/photo.jpg")}`,
  "/_next/image?url=https%3A%2F%2Fexample.org%2Fmedia%2Fphoto.jpg",
  "https://example.org/storage/v1/object/sign/blog/photo.jpg",
  `${storage}/object/public/profile/photo.jpg`,
  `${storage}/render/image/public/profile/photo.jpg`,
]) {
  it(`keeps existing cache rules for ${path}`, () => {
    const url = new URL(path, site);
    assert.equal(
      requiresNetwork({ url, sameOrigin: url.origin === site }),
      false
    );
  });
}
