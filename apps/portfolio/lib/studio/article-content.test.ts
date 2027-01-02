import assert from "node:assert/strict";
import { it } from "node:test";

import {
  articleBody,
  articleContent,
  articleSchema,
} from "./article-content.ts";

const paragraph = { type: "paragraph" };
const body = { type: "doc", content: [paragraph] };
const document = { title: "笔记 · Notes", body };

it("keeps a new article and its title in version one", () => {
  const article = { schemaVersion: 1, document };
  assert.deepEqual(articleContent.parse(article), article);
});

const extraBody = { ...body, unexpected: true };
for (const article of [
  { schemaVersion: 2, document },
  { schemaVersion: 1, document, unexpected: true },
  { schemaVersion: 1, document: { ...document, body: extraBody } },
  { schemaVersion: 1, document: { ...document, title: 42 } },
  { schemaVersion: 1, document: { ...document, html: "<script>" } },
]) {
  it(`rejects an invalid article ${JSON.stringify(article)}`, () => {
    assert(!articleContent.safeParse(article).success);
  });
}

for (const block of [
  { type: "image" },
  { type: "horizontalRule", content: [paragraph] },
  { ...paragraph, content: [{ type: "text", text: "" }] },
  { ...paragraph, attrs: { onload: "run()" } },
  { type: "bulletList", content: [paragraph] },
  ...[0, 1.5].map((start) => ({
    type: "orderedList",
    attrs: { start },
    content: [{ type: "listItem", content: [paragraph] }],
  })),
  { type: "codeBlock", attrs: { language: "js\n~~~" } },
  ...[0, 1.5, 7].map((level) => ({ type: "heading", attrs: { level } })),
]) {
  it(`rejects an invalid block ${JSON.stringify(block)}`, () => {
    assert(!articleBody.safeParse({ ...body, content: [block] }).success);
  });
}

const unsafeLinks = ["javascript:x", "//a", "/\\a", "/\0", "https://", "/a b"];
for (const marks of [
  [{ type: "script" }],
  [{ type: "bold", attrs: { onclick: "run()" } }],
  [{ type: "bold" }, { type: "bold" }],
  ...["target", "rel", "class"].map((key) => [
    { type: "link", attrs: { href: "/", [key]: "unsafe" } },
  ]),
  ...unsafeLinks.map((href) => [{ type: "link", attrs: { href } }]),
]) {
  it(`rejects invalid inline formatting ${JSON.stringify(marks)}`, () => {
    const text = { type: "text", text: "文", marks };
    const content = [{ ...paragraph, content: [text] }];
    assert(!articleBody.safeParse({ ...body, content }).success);
  });
}

for (const [href, expected] of [
  ["//outside.test", ""],
  ["http://example.test", "http://example.test"],
]) {
  it(`renders the editor link ${href} with the validated destination`, () => {
    const link = articleSchema.mark("link", { href });
    assert.deepEqual(link.type.spec.toDOM?.(link, true), [
      "a",
      { ...link.attrs, href: expected },
      0,
    ]);
  });
}
