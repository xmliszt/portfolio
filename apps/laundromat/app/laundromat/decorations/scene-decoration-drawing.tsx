import { getFacePlane } from "@/lib/laundromat/get-face-plane";
import type { IsoProjection } from "@/lib/laundromat/project-iso-point";
import { projectIsoPoint } from "@/lib/laundromat/project-iso-point";
import type {
  SceneConfig,
  SceneDecoration,
} from "@/lib/laundromat/scene-config";

import { ChristmasTreeDrawing } from "./christmas-tree-drawing";
import { CobwebDrawing } from "./cobweb-drawing";
import { GarlandDrawing } from "./garland-drawing";
import { GhostDrawing } from "./ghost-drawing";
import { GoatPaperCut } from "./goat-paper-cut";
import { HollyDrawing } from "./holly-drawing";
import { KumquatDrawing } from "./kumquat-drawing";
import { PoinsettiaDrawing } from "./poinsettia-drawing";
import { PresentDrawing } from "./present-drawing";
import { PumpkinDrawing } from "./pumpkin-drawing";
import { SilkLantern } from "./silk-lantern";
import { SkeletonDrawing } from "./skeleton-drawing";
import { SnowflakesDrawing } from "./snowflakes-drawing";
import { SnowmanDrawing } from "./snowman-drawing";
import { StockingsDrawing } from "./stockings-drawing";

type SceneDecorationDrawingProps = {
  nightOpacity?: number;
  reaction?: number;
  object: SceneDecoration;
  projection: IsoProjection;
  details: SceneConfig["details"];
};

export function SceneDecorationDrawing(props: SceneDecorationDrawingProps) {
  const { object, projection, details } = props;
  switch (object.kind) {
    case "lantern-pair": {
      const { position, size } = object;
      return (
        <g
          data-lm-decoration={object.id}
          className="[&_*]:[vector-effect:non-scaling-stroke]"
        >
          {[position.x + 1.17, position.x + size.w - 0.14].map((x, index) => {
            const center = projectIsoPoint({
              point: { x, y: position.y + 0.32, z: position.z + 0.7 },
              projection,
            });
            return (
              <g
                key={x}
                transform={`translate(${center.x} ${center.y}) scale(${projection.unit * 0.0078})`}
              >
                <SilkLantern
                  overhang={index === 0}
                  nightOpacity={props.nightOpacity ?? 0}
                />
              </g>
            );
          })}
        </g>
      );
    }
    case "goat-cut": {
      const { position, size } = object;
      const face = getFacePlane({
        plane: "side",
        origin: {
          x: position.x + size.w,
          y: position.y + size.d / 2,
          z: position.z + size.h / 2,
        },
        projection,
      });
      return (
        <g
          data-lm-decoration={object.id}
          transform={`${face.transform} scale(${(projection.unit * size.d) / 100})`}
        >
          <GoatPaperCut />
        </g>
      );
    }
    case "kumquat": {
      const { position, size } = object;
      const center = projectIsoPoint({
        point: {
          x: position.x + size.w / 2,
          y: position.y + size.d / 2,
          z: position.z,
        },
        projection,
      });
      return (
        <g
          data-lm-decoration={object.id}
          className="[&_*]:[vector-effect:non-scaling-stroke]"
          transform={`translate(${center.x} ${center.y}) scale(${(projection.unit * size.h) / 198})`}
        >
          <KumquatDrawing
            reaction={props.reaction}
            reactionSettings={details.decorationReaction}
          />
        </g>
      );
    }
    case "ghost":
      return (
        <GhostDrawing
          object={object}
          projection={projection}
          details={details.ghost}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "skeleton":
      return (
        <SkeletonDrawing
          object={object}
          projection={projection}
          details={details.skeleton}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "pumpkin":
      return (
        <PumpkinDrawing
          object={object}
          projection={projection}
          details={details.pumpkin}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "cobweb":
      return (
        <CobwebDrawing
          object={object}
          projection={projection}
          details={details.cobweb}
        />
      );
    case "christmas-tree":
      return (
        <ChristmasTreeDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "present":
      return (
        <PresentDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "stockings":
      return (
        <StockingsDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "snowflakes":
      return (
        <SnowflakesDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "poinsettia":
      return (
        <PoinsettiaDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "snowman":
      return (
        <SnowmanDrawing
          object={object}
          projection={projection}
          details={details.christmas}
          reaction={props.reaction}
          reactionSettings={details.decorationReaction}
        />
      );
    case "garland":
      return (
        <GarlandDrawing
          object={object}
          projection={projection}
          details={details.christmas}
        />
      );
    case "holly":
      return (
        <HollyDrawing
          object={object}
          projection={projection}
          details={details.christmas}
        />
      );
    default: {
      const unhandled: never = object;
      return unhandled;
    }
  }
}
