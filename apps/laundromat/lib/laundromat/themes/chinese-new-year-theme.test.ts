import assert from "node:assert/strict";
import { test } from "node:test";

import { getDecorationSound } from "@/lib/laundromat/decorations/get-decoration-sound";
import { bedroomConfig } from "@/lib/laundromat/first-visit/bedroom-config";
import { isInteractiveSceneObject } from "@/lib/laundromat/is-interactive-scene-object";
import { sceneConfig } from "@/lib/laundromat/scene-config";

import { applySceneTheme } from "./apply-scene-theme";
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

test("Chinese New Year starts on hanamoni. before the usual stations", () => {
  const { scene } = applySceneTheme({
    scene: sceneConfig,
    bedroom: bedroomConfig,
    theme: themes["chinese-new-year"],
  });
  const [first, ...others] = scene.details.tv.stations;
  assert.equal(scene.details.tv.initialStationId, "chinese-new-year");
  assert.equal(first?.id, scene.details.tv.initialStationId);
  assert.equal(first?.videoId, "PwVJoCx-4tg");
  assert.equal(first?.lengthSeconds, 9118);
  assert.deepEqual(others, sceneConfig.details.tv.stations);
});
