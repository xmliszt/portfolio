import type { IsoProjection } from "../project-iso-point";
import { projectIsoPoint } from "../project-iso-point";
import type { SceneDecoration } from "../scene-config";

export function getLanternCenters(options: {
  object: Pick<SceneDecoration, "id" | "position" | "size">;
  projection: IsoProjection;
}) {
  const { position, size } = options.object;
  return [position.x + 1.17, position.x + size.w - 0.14].map((x, index) => ({
    id: `${options.object.id}-${index + 1}`,
    ...projectIsoPoint({
      point: { x, y: position.y + 0.32, z: position.z + 0.7 },
      projection: options.projection,
    }),
  }));
}
