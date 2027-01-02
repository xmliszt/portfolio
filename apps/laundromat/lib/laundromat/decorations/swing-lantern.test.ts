import assert from "node:assert/strict";
import { test } from "node:test";

import { swingLantern } from "./swing-lantern";

function buildLantern(angleRad = 0) {
  const swings: { frames: Keyframe[]; canceled: boolean; cancel(): void }[] =
    [];
  return {
    swings,
    getCTM: () => ({ a: Math.cos(angleRad), b: Math.sin(angleRad) }),
    getAnimations: () => swings,
    animate(frames: Keyframe[]) {
      const swing = {
        frames,
        finished: Promise.resolve(),
        canceled: false,
        cancel() {
          this.canceled = true;
        },
      };
      swings.push(swing);
      return swing;
    },
  };
}

test("a tap at the peak swings back from that angle without stacking", () => {
  const lantern = buildLantern(Math.PI / 12);
  const reducedMotion = Object.assign(new EventTarget(), { matches: false });
  swingLantern({ lantern, reducedMotion });
  swingLantern({ lantern, reducedMotion });
  assert.deepEqual(
    lantern.swings.map((swing) => swing.canceled),
    [true, false]
  );
  const frames = lantern.swings.at(-1)?.frames;
  assert.ok(frames);
  const start = String(frames.at(0)?.transform);
  assert.equal(Math.round(parseFloat(start.slice("rotate(".length))), 15);
  assert.deepEqual(
    frames.slice(1).map((frame) => frame.transform),
    [
      "rotate(-15deg)",
      "rotate(9deg)",
      "rotate(-5deg)",
      "rotate(2.5deg)",
      "rotate(-1deg)",
      "rotate(0deg)",
    ]
  );
});

test("reduced motion stops both swings and prevents another", () => {
  const reducedMotion = Object.assign(new EventTarget(), { matches: false });
  const left = buildLantern();
  const right = buildLantern();
  swingLantern({ lantern: left, reducedMotion });
  assert.equal(left.swings.at(0)?.frames.at(1)?.transform, "rotate(15deg)");
  swingLantern({ lantern: right, reducedMotion });
  assert.equal(left.swings.at(0)?.canceled, false);
  reducedMotion.matches = true;
  reducedMotion.dispatchEvent(new Event("change"));
  swingLantern({ lantern: left, reducedMotion });
  assert.deepEqual(
    [...left.swings, ...right.swings].map((swing) => swing.canceled),
    [true, true]
  );
});

test("a missing lantern returns without throwing", () => {
  swingLantern({
    lantern: null,
    reducedMotion: Object.assign(new EventTarget(), { matches: false }),
  });
});

test("a lantern without a transform matrix starts at rest", () => {
  const lantern = { ...buildLantern(), getCTM: () => null };
  swingLantern({
    lantern,
    reducedMotion: Object.assign(new EventTarget(), { matches: false }),
  });
  const frames = lantern.swings.at(0)?.frames;
  assert.equal(frames?.at(0)?.transform, "rotate(0deg)");
  assert.equal(frames?.at(1)?.transform, "rotate(15deg)");
});
