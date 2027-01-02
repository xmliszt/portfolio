import assert from "node:assert/strict";
import { test } from "node:test";

import { getDecorationSound } from "@/lib/laundromat/decorations/get-decoration-sound";
import { isInteractiveSceneObject } from "@/lib/laundromat/is-interactive-scene-object";

import { parseThemePreference } from "./parse-theme-preference";
import { themes } from "./themes";

test("only kumquats take input and rustle in the New Year rooms", () => {
  const theme = themes["chinese-new-year"];
  for (const objects of [theme.objects, theme.bedroom.decorations]) {
    assert.equal(objects.filter(isInteractiveSceneObject).length, 1);
    for (const object of objects) {
      const tree = object.kind === "kumquat";
      assert.equal(isInteractiveSceneObject(object), tree);
      assert.equal(
        getDecorationSound(object),
        tree ? "poinsettia-rustle" : undefined
      );
    }
  }
});
test("a saved New Year selection stays manual", () => {
  assert.deepEqual(parseThemePreference("chinese-new-year"), {
    kind: "manual",
    themeId: "chinese-new-year",
  });
});
