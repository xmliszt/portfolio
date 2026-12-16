import { RISO } from "@/lib/paws/riso-inks";
import type { Sky } from "@/lib/paws/sky/sky-types";

import type { SceneResources } from "./create-scene-resources";
import { cutGrain } from "./cut-grain";
import { getPaperWashes } from "./get-paper-washes";
import { paintNight } from "./paint-night";
import { paintSkyFar } from "./paint-sky-far";
import { paintSunlight } from "./paint-sunlight";

const REPAINTS_PER_SECOND = 2;

const rgb = (hex: string) =>
  [1, 3, 5]
    .map((start) => Number.parseInt(hex.slice(start, start + 2), 16))
    .join(",");

/** Reuse `resources.paper` when `width`, `height`, `dpr`, `sky` and the `time` step match, otherwise repaint the paper and night layer. */
export function paintPaper(options: {
  resources: SceneResources;
  width: number;
  height: number;
  dpr: number;
  time: number;
  sky?: Sky;
}) {
  const { resources, width, height, dpr, time, sky } = options;
  const key = JSON.stringify([
    width,
    height,
    dpr,
    Math.floor(time * REPAINTS_PER_SECOND),
    sky,
  ]);
  const { paper, wash } = resources;
  if (paper.paintedFor === key) return paper.canvas;
  const deviceWidth = Math.max(1, Math.round(width * dpr));
  const deviceHeight = Math.max(1, Math.round(height * dpr));
  paper.canvas.width = deviceWidth;
  paper.canvas.height = deviceHeight;
  wash.canvas.width = deviceWidth;
  wash.canvas.height = deviceHeight;
  const g = paper.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.fillStyle = RISO.paper;
  g.fillRect(0, 0, deviceWidth, deviceHeight);
  const washes = getPaperWashes({
    seed: resources.paperSeed,
    time,
    width,
    height,
    sky,
  });
  for (const ink of washes) {
    const w = wash.g;
    w.setTransform(1, 0, 0, 1, 0, 0);
    w.globalCompositeOperation = "source-over";
    w.clearRect(0, 0, deviceWidth, deviceHeight);
    w.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = w.createRadialGradient(
      ink.x,
      ink.y,
      ink.r0,
      ink.x,
      ink.y,
      ink.r1
    );
    gradient.addColorStop(0, `rgba(${rgb(ink.ink)},${ink.a0})`);
    gradient.addColorStop(1, `rgba(${rgb(ink.ink)},${ink.a1})`);
    w.fillStyle = gradient;
    w.fillRect(0, 0, width, height);
    cutGrain({
      g: w,
      grain: resources.grain,
      width,
      height,
      dpr,
      strength: 0.9,
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply";
    g.drawImage(wash.canvas, 0, 0);
  }
  if (sky !== undefined) {
    const w = wash.g;
    w.setTransform(1, 0, 0, 1, 0, 0);
    w.globalCompositeOperation = "source-over";
    w.clearRect(0, 0, deviceWidth, deviceHeight);
    paintSkyFar({
      g: w,
      far: resources.skyFar,
      soft: resources.skySoft,
      sky,
      seed: resources.paperSeed,
      time,
      width,
      height,
      dpr,
    });
    cutGrain({
      g: w,
      grain: resources.grain,
      width,
      height,
      dpr,
      strength: 0.9,
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply";
    g.drawImage(wash.canvas, 0, 0);
    paintSunlight({
      g,
      wash,
      mask: resources.sunMask,
      sky,
      width,
      height,
      dpr,
    });
  }
  resources.night.isDark =
    sky !== undefined &&
    paintNight({ night: resources.night, sky, width, height, dpr });
  g.globalCompositeOperation = "source-over";
  g.save();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = width,
    h = height,
    u = Math.min(w, h);
  const sun = sky?.sunlight ?? 1;
  const sx = w * (0.5 + 0.4 * (sky?.sunSide ?? -0.7)),
    sy = h * 0.06;
  const radius = u * 0.72;
  const halo = g.createRadialGradient(sx, sy, radius * 0.08, sx, sy, radius);
  halo.addColorStop(0, "#fffce5");
  halo.addColorStop(1, "#fffce500");
  g.globalAlpha = 0.62 * sun;
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(sx, sy);
  g.rotate(-0.38);
  for (const [x, span] of [
    [-u * 0.15, u * 0.27],
    [u * 0.24, u * 0.073],
    [u * 0.66, u * 0.52],
  ]) {
    const ray = g.createLinearGradient(x, 0, x + span, 0);
    ray.addColorStop(0, "#ffffff00");
    ray.addColorStop(0.12, "#fffff4c9");
    ray.addColorStop(1, "#fff4d100");
    g.globalAlpha = 0.24 * sun;
    g.fillStyle = ray;
    g.fillRect(x, -h, span, h * 3);
  }
  g.restore();
  g.restore();
  paper.paintedFor = key;
  return paper.canvas;
}
