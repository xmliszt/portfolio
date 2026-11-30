import assert from "node:assert/strict";
import { test } from "node:test";

import { applyFilmTone } from "./apply-film-tone";
import { mapScreenRectToSvg } from "./map-screen-rect-to-svg";
import { parseUnicodeRange } from "./parse-unicode-range";

test("lifts black and keeps alpha", () => {
  const toned = applyFilmTone(new Uint8ClampedArray([0, 0, 0, 200]));
  assert.ok((toned[0] ?? 0) > 0);
  assert.ok((toned[2] ?? 0) > (toned[0] ?? 0));
  assert.equal(toned[3], 200);
});

test("reads CSS unicode ranges", () => {
  assert.deepEqual(parseUnicodeRange("U+0000-00FF, U+0131, U+4E??"), [
    { from: 0, to: 255 },
    { from: 0x131, to: 0x131 },
    { from: 0x4e00, to: 0x4eff },
  ]);
});

test("maps the viewfinder onto the drawing's own units", () => {
  assert.deepEqual(
    mapScreenRectToSvg({
      rect: { x: 300, y: 150, width: 200, height: 100 },
      svgBox: { left: 100, top: 50, width: 800, height: 400 },
      viewBox: { x: 0, y: 0, width: 1600, height: 800 },
    }),
    { x: 400, y: 200, width: 400, height: 200 }
  );
});
