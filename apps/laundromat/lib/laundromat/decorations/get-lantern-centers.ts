import type { IsoProjection } from "@/lib/laundromat/project-iso-point";
import { projectIsoPoint } from "@/lib/laundromat/project-iso-point";
import type { SceneDecoration } from "@/lib/laundromat/scene-config";

export const LANTERN_SCALE = 0.0078;
export const HOOK_Y = -99;

export function getLanternCenters(options: {
  object: Pick<SceneDecoration, "id" | "position" | "size">;
  projection: IsoProjection;
}) {
  const { position, size } = options.object;
  const depth = position.y + 0.32;
  const anchor = projectIsoPoint({
    point: { x: 0, y: -depth, z: 0 },
    projection: { unit: 1 / LANTERN_SCALE, origin: { x: 0, y: HOOK_Y } },
  });
  return [position.x + 1.17, position.x + size.w - 0.14].map((x, index) => ({
    id: `${options.object.id}-${index + 1}`,
    anchor,
    ...projectIsoPoint({
      point: { x, y: depth, z: position.z + 0.7 },
      projection: options.projection,
    }),
  }));
}
