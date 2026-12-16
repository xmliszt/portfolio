import { createSeededRandom } from "@/lib/paws/sim/create-seeded-random";

import { createSurface } from "./create-surface";
import type { CreateCanvas } from "./render-types";

export function createFurTexture(createCanvas: CreateCanvas) {
  const { canvas: texture, g } = createSurface({
    createCanvas,
    width: 640,
    height: 320,
  });
  g.setTransform(2, 0, 0, 2, 240, 160);
  const random = createSeededRandom({ seed: 871 });
  const length = 8;
  for (let i = 0; i < 125; i++) {
    const x = random() * 300 - 115,
      y = random() * 118 - 59,
      r = 5 + random() * 34;
    const wash = g.createRadialGradient(x, y, 0, x, y, r);
    const color = random() > 0.52 ? "#fff9d8" : "#733850";
    wash.addColorStop(0, color + "14");
    wash.addColorStop(0.76, color + "0a");
    wash.addColorStop(0.95, color + "11");
    wash.addColorStop(1, color + "00");
    g.fillStyle = wash;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 3600; i++) {
    const x = random() * 300 - 116,
      y = random() * 108 - 54;
    const dx = length * (0.25 + random() * 0.9),
      dy = (y * 0.015 + Math.sin(x * 0.13 + y * 0.2) * 0.18) * dx;
    g.fillStyle = random() > 0.45 ? "#fff6d9" : "#603244";
    g.globalAlpha = random() * 0.17;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x - dx * 0.6, y + dy * 0.22, x - dx, y + dy);
    g.quadraticCurveTo(x - dx * 0.45, y + dy * 0.4 + random() * 2, x, y);
    g.fill();
  }
  return texture;
}
