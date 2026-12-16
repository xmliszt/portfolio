import type { DerivedCat } from "@/lib/paws/sim/derive-cat";

const MAX_REACH = 320;

export function getCatReach(cat: DerivedCat) {
  const { x, y, k } = cat;
  const extent = ([px, py]: readonly number[]) =>
    Math.max(Math.abs(px - x), Math.abs(py - y));
  const reach = Math.max(
    228 * k,
    extent(cat.head) + 74 * k,
    ...cat.tail.map((point, i) => {
      const radius =
        cat.build.tailRadius * (i === cat.tail.length - 1 ? 0.55 : 1.9);
      return extent(point) + (radius + 5) * k;
    }),
    ...cat.legs.map((leg) => extent([leg.x, leg.y]) + (28 + leg.h * 0.35) * k)
  );
  return Math.min(MAX_REACH, reach);
}
