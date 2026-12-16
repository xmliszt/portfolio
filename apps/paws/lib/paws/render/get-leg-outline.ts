import { LOWER_FORELEG, UPPER_FORELEG } from "@/lib/paws/sim/get-foreleg-reach";
import { smoothstep } from "@/lib/paws/sim/smoothstep";

export function getLegOutline(options: {
  span: number;
  height: number;
  front: boolean;
  side: number;
  radius: number;
}) {
  const { span: l, height, front, side, radius: r } = options;
  const length = Math.hypot(l, height);
  const along =
    (length ** 2 + UPPER_FORELEG ** 2 - LOWER_FORELEG ** 2) /
    (2 * Math.max(length, 1));
  const elbowX = l * Math.max(0.3, along / Math.max(length, 1));
  const elbowY = front
    ? side *
      Math.min(
        11,
        Math.sqrt(Math.max(0, UPPER_FORELEG ** 2 - along ** 2)) * 0.45
      ) *
      smoothstep(18, 50, l)
    : 0;
  const path = !front
    ? `M${-r} 0 C${-r} ${-r * 1.2} ${l * 0.41} ${-r} ${l} -10 Q${l + 8} 0 ${l} 10 C${l * 0.33} 10 ${-r * 0.5} ${r * 1.6} ${-r} 0Z`
    : `M-14 0 Q-12 -21 ${elbowX} ${elbowY - 12} Q${elbowX + 8} ${elbowY - 11} ${l} -9 Q${l + 8} 0 ${l} 9 Q${elbowX + 8} ${elbowY + 11} ${elbowX} ${elbowY + 12} Q-12 21 -14 0Z`;
  return { path, elbowY };
}
