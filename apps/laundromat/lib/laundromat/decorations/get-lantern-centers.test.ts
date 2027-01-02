import assert from "node:assert/strict";
import { test } from "node:test";

import { projectIsoPoint } from "@/lib/laundromat/project-iso-point";
import { themes } from "@/lib/laundromat/themes/themes";

import {
  getLanternCenters,
  HOOK_Y,
  LANTERN_SCALE,
} from "./get-lantern-centers";

test("both lantern arms reach the wall at the height of their hooks", () => {
  const object = themes["chinese-new-year"].objects.find(
    (item) => item.kind === "lantern-pair"
  );
  assert.ok(object);
  const projection = { unit: 80, origin: { x: 300, y: 250 } };
  const centers = getLanternCenters({ object, projection });
  assert.equal(centers.length, 2);
  const scale = projection.unit * LANTERN_SCALE;
  for (const center of centers) {
    const wall = projectIsoPoint({
      point: {
        x: center === centers.at(0) ? 8.26 : 9.56,
        y: 0,
        z: 6.8 - HOOK_Y * LANTERN_SCALE,
      },
      projection,
    });
    assert.ok(Math.abs(center.x + center.anchor.x * scale - wall.x) < 1e-6);
    assert.ok(Math.abs(center.y + center.anchor.y * scale - wall.y) < 1e-6);
  }
});
