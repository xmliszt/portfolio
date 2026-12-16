import type { Vec2 } from "./cat-poses";
import type { Point, SimCat } from "./sim-types";

export const PAIR_DISTANCE = 55;
export const STOP_DISTANCE = 6;

export function getPawApproach(options: {
  cat: SimCat;
  point: Point;
  pair?: Point[];
}) {
  const { cat, point, pair } = options;
  const k = cat.build.scale;
  const gap = Math.max(1, Math.hypot(point.x - cat.x, point.y - cat.y));
  const dx = pair ? pair[1].x - pair[0].x : 0;
  const dy = pair ? pair[1].y - pair[0].y : 0;
  const span = Math.hypot(dx, dy);
  function direction(): Vec2 {
    if (span > k) {
      const [towardX, towardY] = cat.repositionDir ?? [
        point.x - cat.x,
        point.y - cat.y,
      ];
      const sign = towardX * dy - towardY * dx >= 0 ? 1 : -1;
      return [(sign * dy) / span, (-sign * dx) / span];
    }
    if (cat.repositionDir !== undefined && gap <= 110 * k)
      return cat.repositionDir;
    return gap < 80 * k
      ? [Math.cos(cat.heading), Math.sin(cat.heading)]
      : [(point.x - cat.x) / gap, (point.y - cat.y) / gap];
  }
  const dir = direction();
  const distance = pair ? PAIR_DISTANCE : 72;
  const goal = {
    x: point.x - dir[0] * distance * k,
    y: point.y - dir[1] * distance * k,
  };

  return { dir, goal };
}
