import assert from "node:assert/strict";
import { test } from "node:test";

import type { CatLook } from "@/lib/paws/cat-look";

import { buildLook } from "./testing/build-look";
import { buildSnapshot } from "./testing/build-snapshot";
import { createSeededRandom } from "./create-seeded-random";
import { createWorldFromSnapshots } from "./create-world-from-snapshots";
import { deriveCat } from "./derive-cat";
import { getCatBuild } from "./get-cat-build";
import { stepWorld } from "./step-world";
import { toCatSnapshot } from "./to-cat-snapshot";

function replay(options: {
  size: CatLook["size"];
  asleep?: boolean;
  neighbourX?: number;
  targets: (_frame: number) => [number, number][];
}) {
  const look = buildLook({ size: options.size });
  const players = [
    { userId: "a", look },
    { userId: "neighbour", look: buildLook({ coat: "black" }) },
  ];
  const x = 800,
    y = 500,
    k = getCatBuild(look).scale;
  const world = createWorldFromSnapshots({
    random: createSeededRandom({ seed: 9 }),
    players,
    toys: [],
    trails: [],
    snapshots: [
      buildSnapshot({
        userId: "a",
        x,
        y,
        pose: options.asleep
          ? { stand: 0, sit: 0, sleep: 1 }
          : { stand: 0, sit: 1, sleep: 0 },
        activity: options.asleep ? "sleep" : "sit",
      }),
      buildSnapshot({
        userId: "neighbour",
        x: options.neighbourX ?? x - 174,
        y,
        pose: { stand: 0, sit: 0, sleep: 1 },
        activity: "sleep",
      }),
    ],
  });
  const cat = world.cats.a;
  const contacts = new Set<string>();
  let simultaneous = false;
  const plantedAfterSlide = new Set<string>();
  for (let frame = 0; frame < (options.neighbourX ? 540 : 300); frame++) {
    const fingers = options.targets(frame).map(([dx, dy], index) => ({
      userId: String(index),
      x: x + dx * k,
      y: y + dy * k,
      pressed: true,
    }));
    const previous = cat.legs.map((leg) => ({ x: leg.x, y: leg.y }));
    const { events } = stepWorld({
      world,
      players,
      fingers,
      dtSeconds: 1 / 60,
    });
    const planted = (
      options.neighbourX ? world.cats.neighbour : cat
    ).legs.flatMap(({ reach }) =>
      reach?.phase === "planted" && reach.target.kind === "finger"
        ? [reach.target.userId]
        : []
    );
    if (new Set(planted).size === 2) simultaneous = true;
    if (frame === 65)
      for (const finger of planted) plantedAfterSlide.add(finger);
    const pose = deriveCat({
      snapshot: toCatSnapshot(cat),
      look,
      time: world.time,
    });
    for (const [index, leg] of pose.legs.slice(0, 2).entries()) {
      if (options.asleep && !cat.legs[index].reach)
        assert.ok(leg.h >= cat.pose.frontH);
      const length = Math.hypot(
        (leg.x - leg.attach[0]) / k,
        (leg.y - leg.attach[1]) / k,
        leg.h - leg.attach[2]
      );
      assert.ok(length <= 94.001, `frame ${frame} foreleg length ${length}`);
      assert.ok(
        Math.hypot(leg.x - previous[index].x, leg.y - previous[index].y) <
          12 * k,
        `jump on frame ${frame}`
      );
    }
    for (const event of events) {
      if (event.kind !== "pawPrint" || event.userId !== "a") continue;
      const leg = cat.legs[event.leg];
      const target = leg.reach?.target;
      if (target?.kind !== "finger") continue;
      const finger = fingers.find((item) => item.userId === target.userId);
      assert.ok(finger);
      assert.equal(pose.legs[event.leg].h, 0);
      assert.equal(event.x, leg.x);
      assert.equal(event.y, leg.y);
      assert.ok(Math.hypot(finger.x - event.x, finger.y - event.y) <= 10 * k);
      contacts.add(target.userId);
    }
  }
  return {
    plantedAfterSlide,
    simultaneous,
    contacts,
    travel: Math.hypot(cat.x - x, cat.y - y) / k,
  };
}

for (const size of ["small", "medium", "large"] as const) {
  test(`a ${size} cat reaches both nearby fingers without walking`, () => {
    const { simultaneous, contacts, travel } = replay({
      size,
      targets: () => [
        [94, -42],
        [94, 42],
      ],
    });
    assert.equal(contacts.size, 2);
    assert.ok(simultaneous);
    assert.equal(travel, 0);
  });
  test(`a ${size} cat walks to both distant fingers and turns for an inline pair`, () => {
    for (const pair of [
      [
        [190, -38],
        [190, 38],
      ],
      [
        [45, 0],
        [145, 0],
      ],
    ] as const) {
      const { simultaneous, contacts, travel } = replay({
        size,
        targets: () => pair.map(([x, y]) => [x, y]),
      });
      assert.equal(contacts.size, 2);
      assert.ok(simultaneous);
      assert.ok(travel > 20);
    }
  });
  test(`a ${size} cat reaches both fingers near the span limit`, () => {
    for (const [forward, side, offset] of [
      [55, 85, 0],
      [94, 82, 0],
      [55, 88, 5],
      [25, 92, 5],
      [30, 89, 6],
    ]) {
      const { simultaneous } = replay({
        size,
        targets: () => [
          [forward, offset - side],
          [forward, offset + side],
        ],
      });
      assert.ok(simultaneous, `missed ${forward} ±${side}`);
    }
  });
  test(`a ${size} cat chooses a reachable finger when the pair is too wide`, () => {
    const { simultaneous, contacts, travel } = replay({
      size,
      targets: () => [
        [190, -125],
        [190, 125],
      ],
    });
    assert.equal(contacts.size, 1);
    assert.ok(!simultaneous);
    assert.ok(travel > 20);
  });
}
test("a finger sliding away during extension leaves no print at its old position", () => {
  const { contacts } = replay({
    size: "medium",
    targets: (frame) =>
      frame < 12
        ? [
            [94, -42],
            [94, 42],
          ]
        : [
            [190, -125],
            [190, 125],
          ],
  });
  assert.equal(contacts.size, 1);
});

test("a slide inside the reach cancels the old landing", () => {
  const { simultaneous } = replay({
    size: "medium",
    targets: (frame) => [
      [frame < 12 ? 94 : 78, -42],
      [frame < 12 ? 94 : 78, 42],
    ],
  });
  assert.ok(simultaneous);
});
test("the cat beside both fingers can land even when the first cat is blocked", () => {
  const players = ["a", "b"].map((userId) => ({ userId, look: buildLook() }));
  const world = createWorldFromSnapshots({
    random: createSeededRandom({ seed: 9 }),
    players,
    toys: [],
    trails: [],
    snapshots: players.map(({ userId }, i) =>
      buildSnapshot({
        userId,
        x: i ? 930 : 800,
        y: 500,
        heading: i ? Math.PI : 0,
        pose: { stand: 0, sit: 1, sleep: 0 },
        activity: "sit",
      })
    ),
  });
  const fingers = [474.8, 525.2].map((y, i) => ({
    userId: String(i),
    x: 908,
    y,
    pressed: true,
  }));
  for (let frame = 0; frame < 180; frame++) {
    stepWorld({ world, players, fingers, dtSeconds: 1 / 60 });
    if (
      world.cats.b.legs
        .slice(0, 2)
        .every((leg) => leg.reach?.phase === "planted")
    )
      return;
  }
  assert.fail("the closer cat never reached the pair");
});

test("a cat waking to one touch lands on the glass before leaving a print", () => {
  const { contacts } = replay({
    size: "medium",
    asleep: true,
    targets: () => [[90, -10]],
  });
  assert.equal(contacts.size, 1);
});
test("a neighbour can land both paws when it blocks the other cat’s approach", () => {
  for (const size of ["medium", "large"] as const) {
    const { simultaneous } = replay({
      size,
      neighbourX: 900,
      targets: () => [
        [100, -20],
        [188, 20],
      ],
    });
    assert.ok(simultaneous);
  }
});
test("either planted paw can stay when the other finger leaves reach", () => {
  for (const [x, y] of [
    [55, 85],
    [94, 42],
  ])
    for (const moving of [0, 1]) {
      const { plantedAfterSlide } = replay({
        size: "medium",
        targets: (frame) =>
          [-y, y].map((dy, index) => [
            frame >= 50 && index === moving ? 395 : x,
            dy,
          ]),
      });
      assert.ok(plantedAfterSlide.has(String(1 - moving)));
    }
});
