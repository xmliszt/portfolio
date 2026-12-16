import type { ToyMarks } from "@/lib/paws/render/toy-marks";
import type { DerivedCat } from "@/lib/paws/sim/derive-cat";
import type { Sky } from "@/lib/paws/sky/sky-types";
import type { ToySnapshot, ToyTrail } from "@/lib/paws/wire-types";

import type { SceneResources } from "./create-scene-resources";
import { drawBoxes } from "./draw-boxes";
import { drawCats } from "./draw-cats";
import { drawFingers } from "./draw-fingers";
import { drawFireflies } from "./draw-fireflies";
import { drawPrints } from "./draw-prints";
import { drawPuddles } from "./draw-puddles";
import { drawToyMarks } from "./draw-toy-marks";
import { drawToys } from "./draw-toys";
import { getCatReach } from "./get-cat-reach";
import { getCoatPalette } from "./get-coat-palette";
import { liftCatOverBox } from "./lift-cat-over-box";
import { paintGlass } from "./paint-glass";
import { paintPaper } from "./paint-paper";
import type {
  AnyContext,
  SceneFinger,
  ScenePrint,
  WorldView,
} from "./render-types";

export function drawScene(options: {
  g: AnyContext;
  width: number;
  height: number;
  dpr: number;
  windowCrop?: { x: number; y: number; width: number; height: number };
  view: WorldView;
  cats: DerivedCat[];
  prints: ScenePrint[];
  fingers: SceneFinger[];
  time: number;
  resources: SceneResources;
  sky?: Sky;
  toys?: ToySnapshot[];
  toyMarks?: ToyMarks;
  trails?: ToyTrail[];
}) {
  const { g, width, height, dpr, view, resources, time, sky, toyMarks } =
    options;
  const toys = options.toys ?? [];
  const crop = options.windowCrop ?? { x: 0, y: 0, width, height };
  const pane = { resources, width: crop.width, height: crop.height, sky };
  const previousLight = resources.paper.paintedFor;
  const previousGlass = resources.glass.paintedFor;
  const paper = paintPaper({
    ...pane,
    time,
    dpr: Math.min(1, Math.sqrt(50000 / (crop.width * crop.height))),
  });
  const glass = paintGlass({ ...pane, dpr });
  const { canvas: background, g: lightLayer } = resources.pane;
  if (
    previousLight !== resources.paper.paintedFor ||
    previousGlass !== resources.glass.paintedFor
  ) {
    if (
      background.width !== glass.width ||
      background.height !== glass.height
    ) {
      background.width = glass.width;
      background.height = glass.height;
    }
    lightLayer.drawImage(paper, 0, 0, background.width, background.height);
    lightLayer.drawImage(glass, 0, 0);
  }
  function drawPane() {
    g.save();
    g.setTransform(1, 0, 0, 1, -crop.x * dpr, -crop.y * dpr);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.drawImage(
      background,
      0,
      0,
      Math.round(crop.width * dpr),
      Math.round(crop.height * dpr)
    );
    g.restore();
  }
  g.save();
  drawPane();
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.setTransform(
    dpr * view.scale,
    0,
    0,
    dpr * view.scale,
    dpr * view.offsetX,
    dpr * view.offsetY
  );
  const draw = { g, unitPx: view.scale };
  const seed = resources.paperSeed;
  function drawPrintsOnGlass() {
    drawPrints({ draw, resources, prints: options.prints, time });
  }
  function drawToysOnGlass() {
    if (toyMarks !== undefined)
      drawToyMarks({
        draw,
        resources,
        marks: toyMarks,
        toys,
        trails: options.trails ?? [],
        time,
      });
    drawToys({ draw, toys, isAirborne: false });
  }
  drawPrintsOnGlass();
  function drawAirborne() {
    drawToys({ draw, toys, isAirborne: true });
  }
  drawAirborne();
  const cats = toys.reduce(
    (lifted, box) =>
      box.kind === "box"
        ? lifted.map((cat) => liftCatOverBox({ cat, box }))
        : lifted,
    options.cats
  );
  const visibleCats = cats
    .map((cat) => ({ cat, reach: getCatReach(cat) }))
    .filter(({ cat, reach: worldReach }) => {
      const reach = worldReach * view.scale;
      const x = cat.x * view.scale + view.offsetX;
      const y = cat.y * view.scale + view.offsetY;
      return (
        x >= -reach && x <= width + reach && y >= -reach && y <= height + reach
      );
    });
  const light = { resources, dpr, time, sunSide: sky?.sunSide ?? -0.7 };
  drawCats({
    draw,
    ...light,
    frost: true,
    cats: visibleCats.map(({ cat, reach }) => ({
      cat,
      reach,
      palette: getCoatPalette({ look: cat.look, userId: cat.userId }),
    })),
  });
  drawToysOnGlass();
  if (toyMarks !== undefined)
    drawPuddles({
      draw,
      toys,
      cats: visibleCats.map(({ cat }) => cat),
      marks: toyMarks,
      ...light,
      drawPane,
      drawPrintsOnGlass,
      drawAirborne,
      drawToysOnGlass,
    });
  drawBoxes({ draw, toys, cats });
  drawFingers({ draw, resources, fingers: options.fingers, time });
  if (resources.night.isDark) {
    g.save();
    g.setTransform(dpr, 0, 0, dpr, -crop.x * dpr, -crop.y * dpr);
    g.globalCompositeOperation = "multiply";
    g.drawImage(resources.night.canvas, 0, 0, crop.width, crop.height);
    g.restore();
  }
  if (sky?.season === "summer" && sky.lamp > 0) {
    g.globalCompositeOperation = "screen";
    drawFireflies({ g, time, seed, strength: sky.lamp });
  }
  g.restore();
}
