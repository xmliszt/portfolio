import { CAT_POSES } from "./cat-poses";
import { getForelegReach } from "./get-foreleg-reach";
import {
  getPawApproach,
  PAIR_DISTANCE,
  STOP_DISTANCE,
} from "./get-paw-approach";
import { getSharedReach } from "./get-shared-reach";
import { BODY_RADIUS } from "./separate-cats";
import type { SimCat, SimFinger } from "./sim-types";

const REACH = 220;
const [, shoulderY, height] = CAT_POSES.sit.frontAttach[1];
const forward = PAIR_DISTANCE + STOP_DISTANCE - CAT_POSES.sit.frontAttach[1][0];
const MAX_SPAN =
  2 * (shoulderY + Math.sqrt(getForelegReach(height) ** 2 - forward ** 2));

/** Return the two nearest pressed fingers of different players that `cat` can put a front paw on at once, or `undefined` when there are not two. */
export function findSharedFingers(options: {
  cat: SimCat;
  fingers: SimFinger[];
  cats: SimCat[];
}): [SimFinger, SimFinger] | undefined {
  const { cat } = options;
  const gapTo = (finger: SimFinger) =>
    Math.hypot(finger.x - cat.x, finger.y - cat.y);
  const [first, second] = options.fingers
    .filter(
      (finger) => finger.present && finger.pressed && gapTo(finger) < REACH
    )
    .toSorted((a, b) => gapTo(a) - gapTo(b));
  if (
    first === undefined ||
    second === undefined ||
    first.userId === second.userId
  )
    return undefined;

  const pair: [SimFinger, SimFinger] = [first, second];
  if (getSharedReach({ cat, fingers: pair }).isInReach) return pair;
  if (
    Math.hypot(first.x - second.x, first.y - second.y) >
    MAX_SPAN * cat.build.scale
  )
    return undefined;
  const point = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  const { goal } = getPawApproach({ cat, point, pair });
  if (
    options.cats.some(
      (other) =>
        other !== cat &&
        other.rest !== undefined &&
        Math.hypot(goal.x - other.x, goal.y - other.y) <
          BODY_RADIUS * (cat.build.scale + other.build.scale)
    )
  )
    return undefined;
  return pair;
}
