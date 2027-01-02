import assert from "node:assert/strict";
import { test } from "node:test";

import { getDecorationSound } from "@/lib/laundromat/decorations/get-decoration-sound";
import { isInteractiveSceneObject } from "@/lib/laundromat/is-interactive-scene-object";

import { parseThemePreference } from "./parse-theme-preference";
import { themes } from "./themes";

test("only the paper goat bleats and both kumquats still rustle", () => {
  const theme = themes["chinese-new-year"];

  assert.deepEqual(
    theme.objects.map((object) => ({
      kind: object.kind,
      interactive: isInteractiveSceneObject(object),
      sound: getDecorationSound(object),
    })),
    [
      { kind: "lantern-pair", interactive: false, sound: undefined },
      { kind: "goat-cut", interactive: true, sound: "sheep-bleat" },
      { kind: "kumquat", interactive: true, sound: "poinsettia-rustle" },
    ]
  );
  assert.deepEqual(
    theme.bedroom.decorations.map((object) => object.kind),
    ["kumquat"]
  );
  for (const tree of theme.bedroom.decorations) {
    assert.ok(isInteractiveSceneObject(tree));
    assert.equal(getDecorationSound(tree), "poinsettia-rustle");
  }
});

test("a saved New Year selection stays manual", () => {
  assert.deepEqual(parseThemePreference("chinese-new-year"), {
    kind: "manual",
    themeId: "chinese-new-year",
  });
});
