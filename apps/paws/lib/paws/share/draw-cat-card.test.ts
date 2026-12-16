import { createCanvas } from "@napi-rs/canvas";
import assert from "node:assert/strict";
import { test } from "node:test";

import { GET } from "@/app/cards/[version]/[code]/route";
import type { AnyCanvas } from "@/lib/paws/render/render-types";
import { buildLook } from "@/lib/paws/sim/testing/build-look";

import { drawCatCard } from "./draw-cat-card";

test("draws the cat in the middle of a server canvas", () => {
  const canvas = createCanvas(240, 126);
  drawCatCard({
    g: canvas.getContext("2d") as unknown as CanvasRenderingContext2D,
    createCanvas: ({ width, height }) =>
      createCanvas(width, height) as unknown as AnyCanvas,
    look: buildLook({ coat: "black" }),
    width: 240,
    height: 126,
  });
  const g = canvas.getContext("2d");
  const lightness = (x: number, y: number) => {
    const [r = 0, gr = 0, b = 0] = g.getImageData(x, y, 1, 1).data;
    return r + gr + b;
  };
  assert.ok(
    lightness(120, 63) < lightness(5, 5) - 150,
    "the middle should hold a dark cat on light paper"
  );
});

test("serves the same single-cat JPEG at versions 5, 6 and 7 after a cache miss", async () => {
  function card({
    version,
    code = "010011101",
  }: {
    version: string;
    code?: string;
  }) {
    return GET(
      new Request("https://paws.garden/cards/" + version + "/" + code),
      { params: Promise.resolve({ version, code }) }
    );
  }
  const previous = await card({ version: "5" });
  const version6 = await card({ version: "6" });
  const current = await card({ version: "7" });
  for (const response of [previous, version6, current]) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "image/jpeg");
    assert.equal(
      response.headers.get("Cache-Control"),
      "public, max-age=31536000, immutable"
    );
  }
  const expected = await previous.arrayBuffer();
  assert.deepEqual(await version6.arrayBuffer(), expected);
  assert.deepEqual(await current.arrayBuffer(), expected);
  assert.equal((await card({ version: "05" })).status, 404);
  assert.equal((await card({ version: "5", code: "invalid" })).status, 404);
});
