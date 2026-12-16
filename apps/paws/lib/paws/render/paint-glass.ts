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
  const key = [w, h, dpr, sky?.weather].join();
  if (glass.paintedFor === key) return glass.canvas;
  const { canvas, g } = glass;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const random = createSeededRandom({ seed: 219 });
  g.scale(dpr, dpr);
  const u = Math.min(w, h);
  function haze({
    x,
    y,
    r,
    color,
    amount,
    core = 0,
  }: {
    x: number;
    y: number;
    r: number;
    color: string;
    amount: number;
    core?: number;
  }) {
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
    haze({ x, y: y * h, r: size * 1.8, color: green, amount: 0.17 });
    for (let i = 0; i < 10; i++) {
      const px = x + (random() - 0.5) * size * 2.2,
        py = y * h + (random() - 0.5) * size * 1.56;
      const r = size * (0.08 + random() * 0.38);
      haze({ x: px, y: py, r, color: green, amount: 0.12, core: 0.15 });
      if (random() < 0.42)
        haze({
          x: px,
          y: py,
          r: r * 0.51,
          color: "#fffad2",
          amount: random() * 0.34,
          core: 0.54,
        });
    }
  }
  const precipitation = createSeededRandom({ seed: 413 });
  if (sky?.weather === "rain")
    for (let i = 0; i < Math.round((w * h) / 1700); i++) {
      const x = precipitation() * w,
        y = precipitation() * h,
        r = 0.5 + Math.pow(precipitation(), 5) * u * 0.007;
      haze({ x, y, r: r * 1.3, color: "#456474", amount: 0.18, core: 0.25 });
      haze({
        x: x + 0.18 * r,
        y: y + 0.38 * r,
        r: r * 0.91,
        color: "#f5ffff",
        amount: 0.61,
        core: 0.15,
      });
    }
  if (sky?.weather === "snow") {
    for (let i = 0; i < Math.round((w * h) / 4500); i++) {
      const x = precipitation() * w,
        y = precipitation() * h;
      haze({
        x,
        y,
        r: 2 + precipitation() * u * 0.014,
        color: "#fcffff",
        amount: 0.3 + precipitation() * 0.44,
        core: 0.22,
      });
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
