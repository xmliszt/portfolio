import assert from "node:assert/strict";
import { it } from "node:test";
import { parse } from "node-html-parser";

import { renderStudioDocument } from "./render-studio-document.ts";

for (const signedIn of [true, false]) {
  const state = signedIn ? "signed in" : "signed out";
  it(`isolates the studio document while ${state}`, () => {
    const document = parse(renderStudioDocument(signedIn));
    assert.equal(document.querySelector("h1[lang=zh-Hans]")?.text, "碎碎念");
    assert.equal(document.querySelector("title")?.text, "Writing studio");
    assert(document.querySelector("meta[name=robots][content*=noindex]"));
    assert.equal(
      document.querySelector("script, audio, iframe, nav, footer, link"),
      null
    );
    const buttons = document.querySelectorAll(
      "form[method=post] button[type=submit]"
    );
    assert.deepEqual(
      buttons.map((button) => button.text),
      [signedIn ? "Sign out" : "Sign in with Google"]
    );
    const links = document
      .querySelectorAll("a")
      .map((link) => link.attributes.href);
    assert.deepEqual(links, signedIn ? ["/posts"] : []);
  });
}
