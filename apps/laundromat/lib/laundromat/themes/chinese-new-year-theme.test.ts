import assert from "node:assert/strict";
import { test } from "node:test";

import { getDecorationSound } from "@/lib/laundromat/decorations/get-decoration-sound";
import { isInteractiveSceneObject } from "@/lib/laundromat/is-interactive-scene-object";

import { parseThemePreference } from "./parse-theme-preference";
import { themes } from "./themes";

test("the lanterns play guzheng, the goat bleats and both kumquats rustle", () => {
  const theme = themes["chinese-new-year"];
  assert.deepEqual(theme.objects.map(getDecorationSound), [
    "lantern-guzheng",
    "sheep-bleat",
    "poinsettia-rustle",
  ]);
  assert.deepEqual(theme.bedroom.decorations.map(getDecorationSound), [
    "poinsettia-rustle",
  ]);
  assert.ok(theme.objects.every(isInteractiveSceneObject));
  assert.ok(theme.bedroom.decorations.every(isInteractiveSceneObject));
});

test("a saved New Year selection stays manual", () => {
  assert.deepEqual(parseThemePreference("chinese-new-year"), {
    kind: "manual",
    themeId: "chinese-new-year",
  });
});
