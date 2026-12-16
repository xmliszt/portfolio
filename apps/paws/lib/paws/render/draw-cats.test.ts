import { createCanvas, Path2D } from "@napi-rs/canvas";
import assert from "node:assert/strict";
import { test } from "node:test";

import { GUIDE_TAKES } from "@/lib/paws/guide/guide-takes";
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
function buildResources() {
  return createSceneResources({
    createCanvas: ({ width, height }) =>
      createCanvas(width, height) as unknown as AnyCanvas,
    createPath: (data) => new Path2D(data),
    paperSeed: 0.37,
  });
}

test("sniffing keeps the rear pad visible over the belly in every pose", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  g.scale(2, 2);
  for (const pose of [
    { stand: 1, sit: 0, sleep: 0 },
    { stand: 0, sit: 1, sleep: 0 },
    { stand: 0, sit: 0, sleep: 1 },
  ])
    for (const sniff of [0, 0.5, 0.9, 1]) {
      const snapshot = {
        ...buildSnapshot({ userId: "a", x: 100, y: 100, pose }),
        sniff,
      };
      const cat = deriveCat({ snapshot, look, time: 3 });
      const leg = cat.legs[3];
      const palette = getCoatPalette({ look, userId: "a" });
      const padGreen = (color: string) => {
        g.clearRect(0, 0, 200, 200);
        palette.pads[3] = color;
        drawCats({
          draw: { g, unitPx: 2 },
          resources,
          time: 3,
          dpr: 1,
          frost: true,
          sunSide: 1,
          cats: [{ cat, palette }],
        });
        const x = Math.round(2 * leg.x - 4 * Math.cos(leg.pawAngle));
        const y = Math.round(2 * leg.y - 4 * Math.sin(leg.pawAngle));
        return g.getImageData(x, y, 1, 1).data[1];
      };
      assert.ok(
        padGreen("#00ff00") - padGreen("#000000") > 50,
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

function buildOverlapCat(options: {
  userId: string;
  coat: "black" | "white";
  x?: number;
  y?: number;
  sleep?: number;
  sit?: number;
  sniff?: number;
  heading?: number;
  paw?: { x: number; y: number; h: number };
}) {
  const { userId, coat, x = 200, y = 200, sleep = 0, sit = 0 } = options;
  const look = buildLook({
    coat,
    pattern: "solid",
    belly: "coat",
    pads: "black",
  });
  const snapshot = buildSnapshot({
    userId,
    x,
    y,
    heading: options.heading,
    pose: { stand: 1 - sleep - sit, sit, sleep },
  });
  snapshot.sniff = options.sniff ?? 0;
  if (options.paw) snapshot.legs[0] = options.paw;
  return {
    cat: deriveCat({ snapshot, look, time: 2 }),
    palette: getCoatPalette({ look, userId }),
  };
}

function createOverlapProbe() {
  const resources = buildResources();
  resources.grain = resources.createCanvas({
    width: resources.grain.width,
    height: resources.grain.height,
  });
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 520,
    height: 400,
  });
  return (cats: ReturnType<typeof buildOverlapCat>[]) => {
    g.fillStyle = "white";
    g.fillRect(0, 0, 520, 400);
    drawCats({
      draw: { g, unitPx: 1 },
      resources,
      time: 2,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats,
    });
    return ({ x, y, size = 1 }: { x: number; y: number; size?: number }) =>
      g.getImageData(x, y, size, size).data;
  };
}

test("a neighbour crossing the wash boundary leaves a sleeper's whiskers unchanged", () => {
  const render = createOverlapProbe();
  const face = { x: 165, y: 165, size: 70 };
  for (const coat of ["black", "white"] as const) {
    const sleeper = buildOverlapCat({ userId: "a", coat, sleep: 1 });
    const alone = render([sleeper])(face);
    for (const x of [474, 473, 474]) {
      const other = buildOverlapCat({
        userId: "b",
        x,
        coat: coat === "black" ? "white" : "black",
      });
      const pixels = render([other, sleeper])(face);
      assert.ok(
        pixels.every((v, i) => v === alone[i]),
        coat + " at " + x
      );
    }
  }
});

test("the nearer wash hides the other coat under the spine, reaching leg and planted foot", () => {
  const render = createOverlapProbe();
  for (const coat of ["black", "white"] as const) {
    const reaching = buildOverlapCat({
      userId: "a",
      coat,
      paw: { x: 280, y: 190, h: 0 },
    });
    const standing = buildOverlapCat({
      userId: "b",
      coat,
      x: 295,
      y: 190,
      sit: 0.1,
    });
    const samples = (["white", "black"] as const).map((behind) => {
      const underFoot = buildOverlapCat({
        userId: "b",
        coat: behind,
        x: 295,
        y: 190,
        sit: 0.1,
      });
      const underSpine = buildOverlapCat({
        userId: "a",
        coat: behind,
        x: 235,
        y: 190,
      });
      const contact = render([reaching, underFoot])({ x: 240, y: 190 });
      const foot = render([underFoot, reaching])({ x: 275, y: 190 });
      const spine = render([underSpine, standing])({ x: 286, y: 190 });
      return { contact, foot, spine };
    });
    assert.deepEqual(samples[0], samples[1]);
  }
});

test("kneading lifts the paw behind a sleeper without moving the upper leg in front", () => {
  const render = createOverlapProbe();
  const sleeper = buildOverlapCat({
    userId: "resting",
    coat: "black",
    x: 288,
    sleep: 1,
  });
  const leg = { x: 250, y: 190 };
  const pad = { x: 268, y: 198 };
  const covered = render([sleeper])(pad);
  const behind = render([sleeper])(leg);
  const samples = [2.36, 3.04].map((h) => {
    const reaching = buildOverlapCat({
      userId: "front",
      coat: "white",
      paw: { ...pad, h },
    });
    const sample = render([reaching, sleeper]);
    return { leg: sample(leg), pad: sample(pad) };
  });
  for (const sample of samples) assert.deepEqual(sample.leg, behind);
  assert.notDeepEqual(samples[0].pad, covered);
  assert.deepEqual(samples[1].pad, covered);
});

test("a lowered head and its nose pass the seated coat together", () => {
  const render = createOverlapProbe();
  const seated = buildOverlapCat({
    userId: "b",
    coat: "white",
    x: 300,
    sit: 1,
  });
  for (const sniff of [0, 0.95]) {
    const standing = buildOverlapCat({ userId: "a", coat: "black", sniff });
    for (const point of [
      { x: 272, y: 200 },
      { x: 289, y: 200 },
    ]) {
      const near = render([sniff ? standing : seated])(point);
      assert.deepEqual(render([standing, seated])(point), near);
    }
  }
});

test("a planted paw stays in front of a lowered head and a raised paw", () => {
  const render = createOverlapProbe();
  const seated = buildOverlapCat({
    userId: "b",
    coat: "white",
    x: 300,
    sit: 1,
    heading: Math.PI,
  });
  const { x, y } = seated.cat.legs[0];
  const pad = { x: Math.round(x), y: Math.round(y) };
  const planted = render([seated])(pad);
  for (const other of [
    buildOverlapCat({ userId: "a", coat: "black", sniff: 0.95 }),
    buildOverlapCat({ userId: "a", coat: "black", paw: { x, y, h: 6 } }),
  ]) {
    for (const pair of [
      [seated, other],
      [other, seated],
    ])
      assert.deepEqual(render(pair)(pad), planted);
  }
});

test("the seated cat's reaching arm hides a standing coat without covering its planted pad", () => {
  const render = createOverlapProbe();
  const arm = buildOverlapCat({
    userId: "a",
    coat: "white",
    sit: 1,
    paw: { x: 300, y: 170, h: 0 },
  });
  const pixel = { x: 240, y: 186 };
  const alone = render([arm])(pixel);
  for (const coat of ["white", "black"] as const) {
    const other = buildOverlapCat({ userId: "b", x: 295, y: 180, coat });
    assert.deepEqual(render([arm, other])(pixel), alone);
  }
  const planted = buildOverlapCat({
    userId: "b",
    x: 295,
    y: 205,
    sit: 0.1,
    coat: "white",
  });
  const reaching = buildOverlapCat({
    userId: "a",
    coat: "black",
    paw: { x: 280, y: 190, h: 0 },
  });
  const pad = { x: 259, y: 190 };
  assert.deepEqual(render([planted, reaching])(pad), render([planted])(pad));
});

test("a seated cat lowers its head past the standing coat", () => {
  const render = createOverlapProbe();
  const standing = buildOverlapCat({ userId: "b", x: 288, coat: "white" });
  for (const sniff of [0.4, 0.6]) {
    const seated = buildOverlapCat({
      userId: "a",
      coat: "black",
      sit: 1,
      sniff,
    });
    for (const point of [
      { x: 231, y: 200 },
      { x: 243, y: 200 },
    ]) {
      const near = render([sniff === 0.4 ? standing : seated])(point);
      assert.deepEqual(render([standing, seated])(point), near);
    }
  }
});

test("a received paw outside the resting silhouette stays visible without shifting the coat", () => {
  const x = 800,
    y = 500;
  const snapshot = buildSnapshot({
    userId: "a",
    x,
    y,
    pose: { stand: 0, sit: 1, sleep: 0 },
    activity: "paw",
  });
  snapshot.legs[0] = { x: x + 136, y: y - 1, h: 0 };
  const cat = deriveCat({ snapshot, time: 3, look });
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 360,
    height: 360,
  });
  g.translate(180 - x, 180 - y);
  function bodyPixels() {
    g.clearRect(x - 180, y - 180, 360, 360);
    drawCats({
      draw: { g, unitPx: 1 },
      resources,
      time: 3,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats: [{ cat, palette: getCoatPalette({ look, userId: "a" }) }],
    });
    return g.getImageData(165, 165, 30, 30).data;
  }
  const grain = bodyPixels();
  assert.ok(g.getImageData(320, 179, 1, 1).data[3] > 100);
  cat.legs[0].x -= 20;
  const other = bodyPixels();
  const shifted = grain.filter(
    (value, i) => i % 4 === 3 && Math.abs(value - other[i]) > 10
  );
  assert.ok(shifted.length < 20, `${shifted.length} body pixels shifted`);
});

test("a neighbour joining the wash keeps grain on the same body pixels", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 640,
    height: 400,
  });
  function sample(x: number, catX = 400.25) {
    const fixed = buildOverlapCat({
      userId: "a",
      coat: "black",
      x: catX,
      sit: 1,
    });
    g.clearRect(0, 0, 640, 400);
    const neighbour = buildOverlapCat({
      userId: "b",
      coat: "white",
      x,
      sleep: 1,
    });
    drawCats({
      draw: { g, unitPx: 1 },
      cats: [fixed, neighbour],
      resources,
      dpr: 1,
      time: 3,
      sunSide: 1,
      frost: true,
    });
    return g.getImageData(385, 185, 30, 30).data;
  }
  const before = sample(125);
  assert.deepEqual(sample(128), before);
  assert.deepEqual(sample(150), before);
  const start = sample(150, 400.499);
  const end = sample(150, 400.501);
  assert.ok(start.every((value, i) => Math.abs(value - end[i]) <= 10));
});

test("the tail eases over the body and the muzzle uses the selected nose ink", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  const render = ({ stand, nose }: { stand: number; nose: string }) => {
    const snapshot = buildSnapshot({
      x: 200,
      y: 200,
      userId: "a",
      pose: { stand, sit: 1 - stand, sleep: 0 },
    });
    const cat = deriveCat({ snapshot, look, time: 3 });
    const palette = { ...getCoatPalette({ look, userId: "a" }), nose };
    g.clearRect(0, 0, 400, 400);
    drawCats({
      draw: { g, unitPx: 1 },
      resources,
      time: 3,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats: [{ cat, palette }],
    });
    return g.getImageData(0, 0, 400, 400).data;
  };
  const stand = 3 / 26;
  const before = render({ stand: stand - 0.000001, nose: "#ffffff" });
  const after = render({ stand: stand + 0.000001, nose: "#ffffff" });
  assert.ok(
    before.filter((value, i) => Math.abs(value - after[i]) > 10).length < 20
  );
  const other = render({ stand: stand + 0.000001, nose: "#000000" });
  assert.ok(after.some((value, i) => Math.abs(value - other[i]) > 70));
});

test("rounded paper edges stay opaque and the lighting guide reuses the pane", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 2880,
    height: 1800,
  });
  const scene = {
    g,
    resources,
    view: { scale: 1, offsetX: 0, offsetY: 0 },
    cats: [],
    fingers: [],
    prints: [],
    dpr: 2,
  };
  for (const [width, height, dpr] of [
    [1440, 900, 2],
    [1366, 768, 1.25],
    [375, 812, 1.5],
  ]) {
    g.canvas.width = Math.round(width * dpr);
    g.canvas.height = Math.round(height * dpr);
    for (let i = 0; i < 2; i++) {
      drawScene({ ...scene, time: 0, width, height, dpr });
      assert.equal(
        g.getImageData(g.canvas.width - 1, g.canvas.height - 1, 1, 1).data[3],
        255
      );
    }
  }
  g.canvas.width = 960;
  g.canvas.height = 640;
  const paper = new Set(),
    glass = new Set();
  for (let i = 0; i < 12; i++) {
    const time = i / 60;
    drawScene({
      ...scene,
      time,
      width: 480,
      height: 320,
      sky: GUIDE_TAKES.light.skyAt(time),
    });
    paper.add(resources.paper.paintedFor);
    glass.add(resources.glass.paintedFor);
  }
  assert.equal(glass.size, 1);
  assert.equal(paper.size, 2);
  const light = GUIDE_TAKES.light;
  for (let i = 0; i < 48; i++) {
    assert.deepEqual(
      light.skyAt(i / 60),
      light.skyAt((i + light.loopSeconds * 60) / 60)
    );
  }
  const rain = { ...scene, time: 1, width: 480, height: 320 };
  function drops(hour: number) {
    const sky = getSky({
      date: new Date(2026, 4, 8),
      latitude: 30,
      override: { hour, season: "summer", weather: "rain" },
    });
    drawScene({ ...rain, sky });
    return resources.glass.g.getImageData(0, 0, 960, 640).data;
  }
  const clear = resources.glass.g.getImageData(0, 0, 960, 640).data;
  const first = drops(16 + 37 / 60 + 10 / 3600);
  assert.ok(first.some((value, i) => value !== clear[i]));
  assert.ok(!glass.has(resources.glass.paintedFor));
  resources.glass.paintedFor = undefined;
  assert.deepEqual(first, drops(16 + 37 / 60 + 11 / 3600));
});

test("fur covers the belly as well as the back", () => {
  const resources = buildResources();
  const { g } = createSurface({
    createCanvas: resources.createCanvas,
    width: 400,
    height: 400,
  });
  const cat = deriveCat({
    snapshot: buildSnapshot({ userId: "a", x: 200, y: 200 }),
    look: buildLook({ coat: "black", pattern: "solid", belly: "coat" }),
    time: 3,
  });
  function belly() {
    g.clearRect(0, 0, 400, 400);
    drawCats({
      draw: { g, unitPx: 1 },
      resources,
      time: 3,
      dpr: 1,
      frost: true,
      sunSide: 1,
      cats: [{ cat, palette: getCoatPalette({ look: cat.look, userId: "a" }) }],
    });
    return g.getImageData(190, 195, 20, 10).data;
  }
  const textured = belly();
  resources.fur = resources.createCanvas({ width: 640, height: 320 });
  assert.notDeepEqual(textured, belly());
});
