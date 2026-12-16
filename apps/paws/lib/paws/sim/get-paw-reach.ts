import { getForelegReach } from "./get-foreleg-reach";
import type { Point, SimCat, SimLeg } from "./sim-types";

export function getPawReach(options: {
  cat: SimCat;
  leg: SimLeg;
  point: Point;
  lift?: number;
}) {
  const { cat, leg, point } = options;
  const [x, y, height] = cat.derived.legs[leg.side < 0 ? 0 : 1].attach;
  const dx = point.x - cat.x - (x - cat.derived.x);
  const dy = point.y - cat.y - (y - cat.derived.y);
  const distance = Math.hypot(dx, dy);
  const radius =
    getForelegReach(height - (options.lift ?? 0)) * cat.build.scale;
  return { dx, dy, distance, radius, reachable: distance <= radius };
}
