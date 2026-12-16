import { createSeededRandom } from "@/lib/paws/sim/create-seeded-random";
import type { Sky } from "@/lib/paws/sky/sky-types";

import type { SceneResources } from "./create-scene-resources";

export function paintGlass(options: {
  resources: SceneResources;
  width: number;
  height: number;
  sky?: Sky;
  dpr: number;
}) {
  const { width: w, height: h, sky, resources } = options;
  const { glass } = resources;
  const dpr = Math.min(options.dpr, Math.sqrt(2400000 / (w * h)));
  const key = [
    w,
    h,
    dpr,
    sky?.weather,
    sky?.season,
    sky?.sunSide,
    sky?.sunlight,
  ].join();
  if (glass.paintedFor === key) return glass.canvas;
  const { canvas, g } = glass;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const random = createSeededRandom({ seed: 219 });
  g.scale(dpr, dpr);
  const u = Math.min(w, h);
  const sun = sky?.sunlight ?? 1;
  const sx = w * (0.5 + 0.4 * (sky?.sunSide ?? -0.7)),
    sy = h * 0.06;
  function haze(
    x: number,
    y: number,
    r: number,
    color: string,
    amount: number,
    core = 0
  ) {
    const light = g.createRadialGradient(x, y, r * core, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color + "00");
    g.globalAlpha = amount;
    g.fillStyle = light;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let j = 0; j < 21; j++) {
    const x = random() * w,
      y = (j < 15 ? 1.13 : 0) - random() * 0.23;
    const size = u * (0.08 + random() * 0.18);
    const green = ["#526d76", "#83ae96", "#d8b35b", "#70a493"][j % 4];
    if (j >= 15 && Math.abs(x - sx) < w * 0.28) continue;
    haze(x, y * h, size * 1.8, green, 0.17);
    for (let i = 0; i < 10; i++) {
      const px = x + (random() - 0.5) * size * 2.2,
        py = y * h + (random() - 0.5) * size * 1.56;
      const r = size * (0.08 + random() * 0.38);
      haze(px, py, r, green, 0.12, 0.15);
      if (random() < 0.42)
        haze(px, py, r * 0.51, "#fffad2", random() * 0.34, 0.54);
    }
  }
  haze(sx, sy, u * 0.72, "#fffce5", 0.62 * sun, 0.08);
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
  if (sky?.weather === "rain")
    for (let i = 0; i < Math.round((w * h) / 1700); i++) {
      const x = random() * w,
        y = random() * h,
        r = 0.5 + Math.pow(random(), 5) * u * 0.007;
      haze(x, y, r * 1.3, "#456474", 0.18, 0.25);
      haze(x + 0.18 * r, y + 0.38 * r, r * 0.91, "#f5ffff", 0.61, 0.15);
    }
  if (sky?.weather === "snow") {
    for (let i = 0; i < Math.round((w * h) / 4500); i++) {
      const x = random() * w,
        y = random() * h;
      haze(
        x,
        y,
        2 + random() * u * 0.014,
        "#fcffff",
        0.3 + random() * 0.44,
        0.22
      );
    }
  }
  g.globalAlpha = 0.12;
  g.fillStyle =
    g.createPattern(options.resources.grain, "repeat") ?? "transparent";
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.63;
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(i === 1 || i === 2 ? w : 0, i >= 2 ? h : 0);
    g.rotate((i * Math.PI) / 2);
    const d = Math.max(3, u * 0.01);
    const edge = g.createLinearGradient(0, 0, 0, d * 1.6);
    [
      "#1744508c",
      "#faffffed",
      "#ffffff42",
      "#3d6e7972",
      "#ffffffb3",
      "#ffffff00",
    ].forEach((c, k) =>
      edge.addColorStop([0, 0.13, 0.22, 0.45, 0.51, 1][k], c)
    );
    g.fillStyle = edge;
    g.fillRect(0, 0, i % 2 ? h : w, d * 1.6);
    g.restore();
  }
  glass.paintedFor = key;
  return canvas;
}
