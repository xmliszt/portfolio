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
        pose: { stand: 0, sit: 1, sleep: 0 },
        activity: "sit",
      }),
      buildSnapshot({
        userId: "neighbour",
        x: x - 174,
        y,
        pose: { stand: 0, sit: 0, sleep: 1 },
        activity: "sleep",
      }),
    ],
  });
  const cat = world.cats.a;
  const contacts = new Set<string>();
  for (let frame = 0; frame < 300; frame++) {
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
    const pose = deriveCat({
      snapshot: toCatSnapshot(cat),
      look,
      time: world.time,
    });
    for (const [index, leg] of pose.legs.slice(0, 2).entries()) {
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
      assert.equal(leg.h, 0);
      assert.equal(event.x, leg.x);
      assert.equal(event.y, leg.y);
      assert.ok(Math.hypot(finger.x - event.x, finger.y - event.y) <= 10 * k);
      contacts.add(target.userId);
    }
  }
  return { contacts, travel: Math.hypot(cat.x - x, cat.y - y) / k };
}

for (const size of ["small", "medium", "large"] as const) {
  test(`a ${size} cat reaches both nearby fingers without walking`, () => {
    const { contacts, travel } = replay({
      size,
      targets: () => [
        [94, -42],
        [94, 42],
      ],
    });
    assert.equal(contacts.size, 2);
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
      const { contacts, travel } = replay({
        size,
        targets: () => pair.map(([x, y]) => [x, y]),
      });
      assert.equal(contacts.size, 2);
      assert.ok(travel > 20);
    }
  });
  test(`a ${size} cat chooses a reachable finger when the pair is too wide`, () => {
    const { contacts, travel } = replay({
      size,
      targets: () => [
        [190, -125],
        [190, 125],
      ],
    });
    assert.equal(contacts.size, 1);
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
