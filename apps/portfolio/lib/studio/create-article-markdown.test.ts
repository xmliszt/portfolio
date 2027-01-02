import assert from "node:assert/strict";
import { it } from "node:test";

import { createArticleMarkdown } from "./create-article-markdown.ts";

const markdown = createArticleMarkdown();

for (const source of [
  "",
  "请看 https://example.test/a，接着读。",
  "# Notes · 碎碎念\n\n中文，**你好**。“Quotes” … *café* — ~~old~~！",
  "## 标题\n\n> 一\n>\n> Two  \n> 三\n\n---",
  "4. Read\n5. 写作\n   - Books\n   - 旅行",
  '[**这里**](https://例子.测试/a_(b)?x=1&y=2 "链接") [返回](/posts) [↑](#top)',
  "`a < b`\n\n```ts\nconst s = '<script>'\n```",
]) {
  it(`round-trips ${JSON.stringify(source)}`, () => {
    const body = markdown.parse(source);
    assert.equal(markdown.serialize(body), source);
  });
}

it("preserves literal punctuation and HTML characters as text", () => {
  const body = markdown.parse("A &amp; B \\* &lt;标签&gt; 🖋️");
  const paragraph = body.content.at(0);
  assert(paragraph?.type === "paragraph");
  assert.deepEqual(paragraph.content, [
    { type: "text", text: "A & B * <标签> 🖋️" },
  ]);
  assert.deepEqual(markdown.parse(markdown.serialize(body)), body);
});

for (const source of [
  "0. zero",
  "- # Heading",
  "- 1. first",
  "<script>alert(1)</script>",
  "> text <img src=x onerror=run()>",
  "a ![photo](x) b",
  "keep\n\n|a|b|\n|---|---|\n|c|d|",
  "a\n\n   ~~~js\ncode\n   ~~~",
  "[x](javascript:alert(1))",
  "[](data:text/html,unsafe)",
  "[x](javascript&#58;alert)",
]) {
  it(`rejects ${JSON.stringify(source)}`, () => {
    assert.throws(() => markdown.parse(source));
  });
}

it("refuses export if literal text would become a heading", () => {
  const text = { type: "text", text: "# literal" };
  const content = [{ type: "paragraph", content: [text] }];
  assert.throws(
    () => markdown.serialize({ type: "doc", content }),
    /cannot preserve/
  );
});

it("validates editor attributes before export", () => {
  const content = [{ type: "paragraph", attrs: { onclick: "run()" } }];
  assert.throws(() => markdown.serialize({ type: "doc", content }));
});
