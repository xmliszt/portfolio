import { createCanvas, Path2D } from "@napi-rs/canvas";
import assert from "node:assert/strict";
import { test } from "node:test";

import { deriveCat } from "@/lib/paws/sim/derive-cat";
import { buildLook } from "@/lib/paws/sim/testing/build-look";
import { buildSnapshot } from "@/lib/paws/sim/testing/build-snapshot";
import { getSky } from "@/lib/paws/sky/get-sky";

import { createSceneResources } from "./create-scene-resources";
import { createSurface } from "./create-surface";
import { drawCats } from "./draw-cats";
import { drawScene } from "./draw-scene";
import { getCoatPalette } from "./get-coat-palette";
import { getTintedPrint } from "./get-tinted-print";
import type { AnyCanvas } from "./render-types";

const look = buildLook({ belly: "coat" });
const base = getCoatPalette({ look, userId: "a" });
const palette = {
  ...base,
  spine: ["#000001", "#000002", "#000003", "#000004"],
  neck: "#000005",
  head: "#000006",
  ears: "#000007",
  thighs: ["#000008", "#000009"],
  leg: "#00000a",
  lowerLeg: "#00000b",
  sock: "#00000c",
  nose: "#00000d",
  tail: base.tail.map((_, i) => `#0001${i.toString(16).padStart(2, "0")}`),
} satisfies typeof base;

function buildResources() {
  return createSceneResources({
    createCanvas: ({ width, height }) =>
      createCanvas(width, height) as unknown as AnyCanvas,
    createPath: (data) => new Path2D(data),
    paperSeed: 0.37,
  });
}
function getFillOrder(options: {
  pose: { stand: number; sit: number; sleep: number };
  sniff: number;
}) {
  const resources = buildResources();
  const g = resources.layer.g;
  const order: string[] = [];
  const record = () => {
    const style = typeof g.fillStyle === "string" ? g.fillStyle : "gradient";
    if (order.at(-1) !== style) order.push(style);
  };
  const fill = g.fill.bind(g);
  const stroke = g.stroke.bind(g);
  g.fill = () => {
    record();
    fill();
  };
  g.stroke = () => {
    record();
    stroke();
  };
  const output = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  const snapshot = {
    ...buildSnapshot({ userId: "a", x: 0, y: 0, pose: options.pose }),
    sniff: options.sniff,
  };
  drawCats({
    draw: { g: output.g, unitPx: 1 },
    resources,
    time: 3,
    dpr: 1,
    frost: true,
    sunSide: 1,
    cats: [{ cat: deriveCat({ snapshot, look, time: 3 }), palette }],
  });
  assert.ok(order.length > 10);
  return order.join(" ");
}

test("sniffing never changes which parts of a cat cover which", () => {
  for (const pose of [
    { stand: 1, sit: 0, sleep: 0 },
    { stand: 0, sit: 1, sleep: 0 },
    { stand: 0, sit: 0, sleep: 1 },
  ]) {
    const still = getFillOrder({ pose, sniff: 0 });
    for (const sniff of [0.5, 0.9, 1])
      assert.equal(
        getFillOrder({ pose, sniff }),
        still,
        `${JSON.stringify(pose)} at sniff ${sniff}`
      );
  }
});

test("a paw print makes just the requested mask and reuses it for another ink", () => {
  const resources = buildResources();
  const mask = (color: string) =>
    getTintedPrint({ resources, color, variant: 2 });
  const first = mask("#e2758f");
  assert.deepEqual(Object.keys(resources.pawMasks), ["2"]);
  const texture = resources.pawMasks[2];
  assert.notEqual(first, mask("#3a2f35"));
  assert.equal(texture, resources.pawMasks[2]);
  assert.equal(first, mask("#e2758f"));
});

test("a photo crops the room light and cat together, even across a change of weather", () => {
  const resources = buildResources();
  const full = { width: 420, height: 280 };
  const crop = { x: 90, y: 60, ...full };
  const photo = { width: 220, height: 160 };
  const room = createSurface({ ...full, createCanvas: resources.createCanvas });
  const frame = createSurface({
    ...photo,
    createCanvas: resources.createCanvas,
  });
  const snapshot = buildSnapshot({
    userId: "a",
    x: 200,
    y: 140,
    pose: { stand: 1, sit: 0, sleep: 0 },
  });
  const time = 3;
  const scene = {
    dpr: 1,
    time,
    cats: [
      deriveCat({ snapshot, look, time }),
      deriveCat({
        snapshot: buildSnapshot({
          userId: "b",
          x: 225,
          y: 145,
          pose: { stand: 0, sit: 0, sleep: 1 },
        }),
        look: buildLook({ coat: "white", pattern: "solid" }),
        time,
      }),
    ],
    prints: [],
    fingers: [],
  };
  const draw = (hour: number) => {
    const sky = getSky({
      date: new Date(2026, 4, 8, hour),
      latitude: 30,
      override: {
        hour,
        season: "summer",
        weather: hour === 9 ? "rain" : "clear",
      },
    });
    drawScene({
      ...scene,
      ...full,
      g: room.g,
      resources,
      sky,
      view: { scale: 1, offsetX: 0, offsetY: 0 },
    });
    drawScene({
      ...scene,
      ...photo,
      g: frame.g,
      resources: buildResources(),
      sky,
      windowCrop: crop,
      view: { scale: 1, offsetX: -crop.x, offsetY: -crop.y },
    });
    const expected = room.g.getImageData(
      crop.x,
      crop.y,
      photo.width,
      photo.height
    ).data;
    const actual = frame.g.getImageData(0, 0, photo.width, photo.height).data;
    const different = actual.reduce(
      (count, value, i) => count + Number(Math.abs(value - expected[i]) > 2),
      0
    );
    assert.ok(
      different < actual.length * 0.001,
      `mismatched channels in the photo: ${different}`
    );
    return actual;
  };
  const morning = draw(9);
  const night = draw(22);
  assert.notDeepEqual(morning, night);
});

test("scaling a smaller cat samples transparent pixels past both wash edges", () => {
  const resources = buildResources();
  const output = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  function paint({ size, sleep }: { size: "large" | "small"; sleep: number }) {
    const look = buildLook({ size, coat: "black" });
    const snapshot = buildSnapshot({
      userId: "a",
      x: 200,
      y: 200,
      heading: Math.PI / 2,
      pose: { stand: 1 - sleep, sit: 0, sleep },
    });
    drawCats({
      draw: { g: output.g, unitPx: 1 },
      resources,
      time: 3,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats: [
        {
          cat: deriveCat({ snapshot, look, time: 3 }),
          palette: getCoatPalette({ look, userId: "a" }),
        },
      ],
    });
  }
  paint({ size: "large", sleep: 1 });
  paint({ size: "large", sleep: 0 });
  paint({ size: "small", sleep: 0 });
  for (const { g, canvas } of [resources.layer, resources.diffusion]) {
    const { width, height } = canvas;
    const edge = canvas === resources.layer.canvas ? 242 : 153;
    assert.ok(g.getImageData(edge / 2, edge / 2, 1, 1).data[3] > 0);
    const bottom = g.getImageData(0, edge, width, height - edge).data;
    const right = g.getImageData(edge, 0, width - edge, height).data;
    assert.ok(!bottom.some(Boolean), "previous ink below the cat");
    assert.ok(!right.some(Boolean), "previous ink to the right of the cat");
  }
});

test("the nearest coat and planted paws hide the cat behind them in either input order", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  const catAtCenter = ({
    coat,
    sleep,
  }: {
    coat: "white" | "black";
    sleep: number;
  }) => {
    const look = buildLook({ coat, pattern: "solid", belly: "coat" });
    const snapshot = buildSnapshot({
      userId: coat,
      x: 200,
      y: 200,
      pose: { stand: 1 - sleep, sit: 0, sleep },
    });
    return {
      cat: deriveCat({ snapshot, look, time: 2 }),
      palette: getCoatPalette({ look, userId: coat }),
    };
  };
  function sample(cats: ReturnType<typeof catAtCenter>[]) {
    g.fillStyle = "white";
    g.fillRect(0, 0, 400, 400);
    drawCats({
      draw: { g, unitPx: 1 },
      resources,
      time: 2,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats,
    });
    return {
      body: g.getImageData(192, 200, 1, 1).data,
      pad: g.getImageData(228, 185, 1, 1).data,
    };
  }
  for (const coat of ["black", "white"] as const) {
    const resting = catAtCenter({ coat, sleep: 1 });
    const standing = catAtCenter({
      coat: coat === "black" ? "white" : "black",
      sleep: 0,
    });
    const { body } = sample([resting]);
    const { pad } = sample([standing]);
    assert.ok(pad[0] > pad[1] + 50);
    for (const pair of [
      [resting, standing],
      [standing, resting],
    ]) {
      const actual = sample(pair);
      assert.ok(
        actual.body.every((v, i) => Math.abs(v - body[i]) <= 2),
        `coat ${actual.body} vs ${body}`
      );
      assert.ok(
        actual.pad.every((v, i) => Math.abs(v - pad[i]) <= 2),
        `pad ${actual.pad} vs ${pad}`
      );
    }
    for (const leg of standing.cat.legs) leg.h = 10;
    const lifted = sample([standing, resting]);
    const covered = sample([resting]);
    assert.ok(
      lifted.pad.every((v, i) => Math.abs(v - covered.pad[i]) <= 2),
      `raised paw ${lifted.pad} vs ${covered.pad}`
    );
  }
});
