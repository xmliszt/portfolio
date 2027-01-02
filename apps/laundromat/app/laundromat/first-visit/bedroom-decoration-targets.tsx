import { hitTargetClasses } from "@/app/laundromat/hit-target-classes";
import { useLaundromatCopy } from "@/app/laundromat/i18n/use-laundromat-copy";
import { describeSceneObject } from "@/lib/laundromat/describe-scene-object";
import { getBoxFaces } from "@/lib/laundromat/get-box-faces";
import type { IsoProjection } from "@/lib/laundromat/project-iso-point";
import type { SceneDecoration } from "@/lib/laundromat/scene-config";
import { toClipPath } from "@/lib/laundromat/to-clip-path";

type BedroomDecorationTargetsProps = {
  decorations: SceneDecoration[];
  projection: IsoProjection;
  onActivate: (_object: SceneDecoration) => void;
};

export function BedroomDecorationTargets(props: BedroomDecorationTargetsProps) {
  const { copy } = useLaundromatCopy();
  return props.decorations.map((object) => {
    const label = describeSceneObject({ object, copy })?.label;
    if (label === undefined) return undefined;
    const faces = getBoxFaces({
      position: object.position,
      size: object.size,
      projection: props.projection,
    });
    const x = Math.min(...faces.outline.map((point) => point.x));
    const y = Math.min(...faces.outline.map((point) => point.y));
    const bounds = {
      x,
      y,
      width: Math.max(...faces.outline.map((point) => point.x)) - x,
      height: Math.max(...faces.outline.map((point) => point.y)) - y,
    };
    return (
      <button
        key={object.id}
        type="button"
        data-hit-target={object.id}
        aria-label={label}
        className={
          object.kind === "kumquat"
            ? hitTargetClasses.kumquat
            : hitTargetClasses.default
        }
        style={{
          left: x,
          top: y,
          width: bounds.width,
          height: bounds.height,
          clipPath: toClipPath({ outline: faces.outline, bounds }),
        }}
        onClick={() => props.onActivate(object)}
      />
    );
  });
}
