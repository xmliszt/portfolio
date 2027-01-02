import { hitTargetClasses } from "@/app/laundromat/hit-target-classes";
import type { LaidOutObject } from "@/lib/laundromat/build-scene-layout";
import { toClipPath } from "@/lib/laundromat/to-clip-path";

type HitTargetButtonProps = {
  laidOut: LaidOutObject;
  label: string;
  pressed: boolean | undefined;
  onActivate: (_lanternId?: string) => void;
  onPointerShowTooltip: () => void;
  onKeyboardShowTooltip: () => void;
  onHideTooltip: () => void;
};

export function HitTargetButton(props: HitTargetButtonProps) {
  const { bounds, faces } = props.laidOut;
  if (props.laidOut.lanterns) {
    return props.laidOut.lanterns.map((center, index) => (
      <button
        key={center.id}
        type="button"
        data-hit-target={center.id}
        aria-label={`${props.label} ${index + 1}`}
        className={hitTargetClasses.kumquat}
        style={{
          left: center.x,
          top: center.y,
          width: bounds.width * 0.3,
          aspectRatio: "1",
          minWidth: "calc(24px / var(--lm-camera-scale, 1))",
          transform: "translate(-50%, -50%)",
        }}
        onClick={() => props.onActivate(center.id)}
      />
    ));
  }
  const isGoat = props.laidOut.object.kind === "goat-cut";
  const clipPath = toClipPath({ outline: faces.outline, bounds });

  function handleFocus(event: React.FocusEvent<HTMLButtonElement>) {
    if (event.currentTarget.matches(":focus-visible")) {
      props.onKeyboardShowTooltip();
    }
  }

  return (
    <button
      type="button"
      data-hit-target={props.laidOut.object.id}
      aria-label={props.label}
      aria-pressed={props.pressed}
      className={
        isGoat || props.laidOut.object.kind === "kumquat"
          ? hitTargetClasses.kumquat
          : hitTargetClasses.default
      }
      style={{
        width: bounds.width,
        height: bounds.height,
        ...(isGoat
          ? {
              left: bounds.x + bounds.width / 2,
              top: bounds.y + bounds.height / 2,
              minWidth: "calc(32px / var(--lm-camera-scale, 1))",
              minHeight: "calc(32px / var(--lm-camera-scale, 1))",
              transform: "translate(-50%, -50%)",
            }
          : { left: bounds.x, top: bounds.y, clipPath }),
      }}
      onClick={() => props.onActivate()}
      onPointerEnter={props.onPointerShowTooltip}
      onPointerLeave={props.onHideTooltip}
      onFocus={handleFocus}
      onBlur={props.onHideTooltip}
    />
  );
}
