import { createCanvas } from "@napi-rs/canvas";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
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

function card({
  version,
  code = "010011101",
}: {
  version: string;
  code?: string;
}) {
  return GET(new Request("https://paws.garden/cards/" + version + "/" + code), {
    params: Promise.resolve({ version, code }),
  });
}

const versions = ["1", "2", "3", "4", "5", "6", "7"];

test("the checked-in server archive matches the pinned releases", () => {
  const archive = readFileSync("app/cards/_archive/build/handlers.mjs");
  assert.equal(
    createHash("sha256").update(archive).digest("hex"),
    "aff89e09714595682cc1093557dd3cb50b8a2358f4351b4d612ea699666e5bae"
  );
});

test("a cache miss returns each historical JPEG and preserves the common v5 to v7 image", async () => {
  const hashes = [];
  for (const version of versions) {
    const response = await card({ version });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "image/jpeg");
    assert.equal(
      response.headers.get("Cache-Control"),
      "public, max-age=31536000, immutable"
    );
    const bytes = new Uint8Array(await response.arrayBuffer());
    assert.deepEqual([...bytes.slice(0, 3)], [255, 216, 255]);
    hashes.push(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(new Set(hashes.slice(0, 5)).size, 5);
  assert.equal(hashes[4], hashes[5]);
  assert.equal(hashes[4], hashes[6]);
});

test("historical card URLs reject unknown versions and malformed look codes", async () => {
  for (const version of [
    "0",
    "01",
    "05",
    "7.0",
    "v1",
    "-1",
    "constructor",
    "99",
  ]) {
    assert.equal((await card({ version })).status, 404);
  }
  for (const version of versions) {
    for (const code of [
      "",
      "01001110",
      "0100111010",
      "010011191",
      "z10011101",
      "01001110A",
    ]) {
      const response = await card({ version, code });
      assert.equal(response.status, 404);
      assert.equal(response.headers.has("Cache-Control"), false);
    }
  }
});
