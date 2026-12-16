import { CAT_POSES } from "./cat-poses";
import { getCatFrame } from "./get-cat-frame";
import { getForelegReach } from "./get-foreleg-reach";
import { getPawReach } from "./get-paw-reach";
import type { SimCat, SimFinger } from "./sim-types";
import { worldToCat } from "./world-to-cat";

export function getSharedReach(options: { cat: SimCat; fingers: SimFinger[] }) {
  const { cat, fingers } = options;
  const frame = getCatFrame(cat);
  const locals = fingers.map((candidate) => ({
    finger: candidate,
    local: worldToCat(frame, candidate),
  }));
  const [left, right] = locals.toSorted((a, b) => a.local[1] - b.local[1]);
  const pair = [
    { leg: cat.legs[0], target: left },
    { leg: cat.legs[1], target: right },
  ];
  const isInReach = pair.every(({ leg, target }, index) => {
    const [x, y, h] = CAT_POSES.sit.frontAttach[index];
    const [fx, fy] = target.local;
    return (
      fx > x &&
      Math.hypot(fx - x, fy - y) <= getForelegReach(h) &&
      getPawReach({ cat, leg, point: target.finger }).reachable
    );
  });

  return { pair, isInReach };
}
