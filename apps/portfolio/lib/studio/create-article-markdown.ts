import type { JSONContent } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";

import {
  articleBody,
  articleExtensions,
  articleSchema,
} from "./article-content.ts";

const supported = new Set(
  "space paragraph heading blockquote list list_item hr code text escape em strong del codespan link br".split(
    " "
  )
);

export function createArticleMarkdown() {
  const manager = new MarkdownManager({ extensions: articleExtensions });
  const lexer = manager.instance;
  lexer.use({ tokenizer: { url: () => undefined } });

  function parse(markdown: string) {
    lexer.walkTokens(lexer.lexer(markdown), (token) => {
      if (!supported.has(token.type))
        throw new Error(`Unsupported Markdown: ${token.type}`);
      if (token.type === "list" && /^\s*0+[.)]/.test(token.raw))
        throw new Error("List numbering must start above zero");
      if (
        token.type === "list_item" &&
        ["heading", "list"].includes(token.tokens?.at(0)?.type ?? "")
      )
        throw new Error("Start list items with a paragraph");
      if (token.type === "link" && !token.text) throw new Error("Empty link");
      if (token.type === "code" && /^ {1,3}(`{3}|~{3})/.test(token.raw))
        throw new Error("Indentation would hide a code block");
    });
    return articleBody.parse(
      markdown === ""
        ? { type: "doc", content: [{ type: "paragraph" }] }
        : manager.parse(markdown)
    );
  }

  function serialize(body: JSONContent) {
    const document = articleSchema.nodeFromJSON(articleBody.parse(body));
    const markdown = manager.serialize(document.toJSON());
    if (!document.eq(articleSchema.nodeFromJSON(parse(markdown))))
      throw new Error("Markdown cannot preserve this formatting");
    return markdown;
  }

  return { parse, serialize };
}
