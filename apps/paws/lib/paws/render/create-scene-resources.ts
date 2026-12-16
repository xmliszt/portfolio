import { createFurTexture } from "./create-fur-texture";
import { createGrainTexture } from "./create-grain-texture";
import { createSurface, type Surface } from "./create-surface";
import type { AnyCanvas, CreateCanvas } from "./render-types";

export type SceneResources = {
  createCanvas: CreateCanvas;
  createPath: (_data?: string) => Path2D;
  fur: AnyCanvas;
  diffusion: Surface;
  pane: Surface;
  glass: Surface & { paintedFor: string | undefined };
  grain: AnyCanvas;
  pawMasks: { [variant: number]: AnyCanvas };
  /** Each visitor's fingerprint by `userId`, made the first time it is drawn, and the scratch canvas a print is cut and inked on. */
  ridges:
    | {
        fingerprints: { [userId: string]: AnyCanvas | undefined };
        mask: Surface;
      }
    | undefined;
  /** Paw prints already tinted, by `color:variant`. */
  tintedPrints: { [key: string]: AnyCanvas };
  /** Picks where the paper's palettes start, from 0 to 1. */
  paperSeed: number;
  paper: Surface & { paintedFor: string | undefined };
  /** Scratch canvas each ink wash is graded on before it is printed onto the paper. */
  wash: Surface;
  layer: Surface;
  overlap: Surface;
  /** Small canvases the far sky is painted on before it is scaled up, and the sunlight patch mask. */
  skyFar: Surface;
  skySoft: Surface;
  sunMask: Surface;
  night: Surface & { isDark: boolean };
};

/** Return the textures and scratch canvases one scene renderer keeps between frames, made with `createCanvas`, with the paper's palettes starting from `paperSeed`. */
export function createSceneResources(options: {
  createCanvas: CreateCanvas;
  createPath?: (_data?: string) => Path2D;
  paperSeed: number;
}): SceneResources {
  const { createCanvas } = options;
  return {
    createCanvas,
    paperSeed: options.paperSeed,
    createPath: options.createPath ?? ((data) => new Path2D(data)),
    pane: createSurface({ createCanvas, width: 1, height: 1 }),
    glass: {
      ...createSurface({ createCanvas, width: 1, height: 1 }),
      paintedFor: undefined,
    },
    diffusion: createSurface({ createCanvas, width: 240, height: 240 }),
    fur: createFurTexture(createCanvas),
    grain: createGrainTexture({ createCanvas }),
    pawMasks: {},
    ridges: undefined,
    tintedPrints: {},
    paper: {
      ...createSurface({ createCanvas, width: 1, height: 1 }),
      paintedFor: undefined,
    },
    wash: createSurface({ createCanvas, width: 1, height: 1 }),
    layer: createSurface({ createCanvas, width: 1, height: 1 }),
    overlap: createSurface({ createCanvas, width: 1, height: 1 }),
    skyFar: createSurface({ createCanvas, width: 1, height: 1 }),
    skySoft: createSurface({ createCanvas, width: 1, height: 1 }),
    sunMask: createSurface({ createCanvas, width: 1, height: 1 }),
    night: {
      ...createSurface({ createCanvas, width: 1, height: 1 }),
      isDark: false,
    },
  };
}
