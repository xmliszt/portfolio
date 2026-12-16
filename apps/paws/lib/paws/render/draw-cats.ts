import { COAT_INKS } from "@/lib/paws/cat-look";
import { drawPads } from "@/lib/paws/render/draw-pads";
import { sampleCurve } from "@/lib/paws/render/sample-curve";
import { traceOutline } from "@/lib/paws/render/trace-outline";
import type { Vec2, Vec4 } from "@/lib/paws/sim/cat-poses";
import type { DerivedCat } from "@/lib/paws/sim/derive-cat";
import { LOWER_FORELEG, UPPER_FORELEG } from "@/lib/paws/sim/get-foreleg-reach";
import { smoothstep } from "@/lib/paws/sim/smoothstep";

import type { SceneResources } from "./create-scene-resources";
import { getCatReach } from "./get-cat-reach";
import type { CoatPalette } from "./get-coat-palette";
import { mixHex } from "./mix-hex";
import type { AnyCanvas, AnyContext, DrawContext } from "./render-types";

type Coat = {
  base: string;
  dark: string;
  shadow: string;
  palette: CoatPalette;
  texture: AnyCanvas;
};
type CatPaint = {
  g: AnyContext;
  createPath: SceneResources["createPath"];
  cat: DerivedCat;
  coat: Coat;
  frost: boolean;
  time: number;
  sunSide: number;
  unitPx: number;
};
type Pigment = string | CanvasGradient;
function wash({
  g,
  color,
  alpha,
  path,
  bleed = 0,
}: {
  g: AnyContext;
  color: Pigment;
  alpha: number;
  path: Path2D;
  bleed?: number;
}) {
  g.fillStyle = color;
  if (bleed > 0.1) {
    g.strokeStyle = color;
    g.lineJoin = "round";
    for (const d of [2.4, 1.45, 0.67]) {
      g.lineWidth = d * bleed;
      g.globalAlpha = alpha * 0.17;
      g.stroke(path);
    }
  }
  g.globalAlpha = alpha;
  g.fill(path);
  g.globalAlpha = 1;
}

function dab({
  g,
  x,
  y,
  r,
  color,
  alpha,
}: {
  g: AnyContext;
  x: number;
  y: number;
  r: number;
  color: string;
  alpha: number;
}) {
  const shade = g.createRadialGradient(x, y, 0, x, y, r);
  shade.addColorStop(0, color);
  shade.addColorStop(0.5, color + "90");
  shade.addColorStop(1, color + "00");
  g.globalAlpha = alpha;
  g.fillStyle = shade;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}

function contour({ path, points }: { path: Path2D; points: Vec2[] }) {
  path.moveTo(...points[0]);
  for (let i = 0; i < points.length; i++) {
    const a = points.at(i - 1) ?? points[0],
      b = points[i],
      c = points[(i + 1) % points.length],
      d = points[(i + 2) % points.length];
    path.bezierCurveTo(
      b[0] + (c[0] - a[0]) * 0.16,
      b[1] + (c[1] - a[1]) * 0.16,
      c[0] - (d[0] - b[0]) * 0.16,
      c[1] - (d[1] - b[1]) * 0.16,
      ...c
    );
  }
  path.closePath();
  return path;
}

function tail({
  g,
  cat,
  coat,
  createPath,
  opacity,
}: CatPaint & { opacity: number }) {
  const { k, build } = cat;
  const n = cat.tail.length - 1;
  const samples = sampleCurve({
    points: cat.tail.map(([x, y], i): Vec4 => {
      const t = i / n;
      const plume =
        cat.look.tailShape === "plume" ? Math.sin(Math.PI * t) * 0.48 : 0;
      return [
        x,
        y,
        build.tailRadius *
          k *
          (1.31 - 0.72 * Math.pow(t, 1.7) + plume) *
          (1 + 0.06 * build.fluff) *
          (1 - (0.22 * Math.max(0, t - 0.87)) / 0.13),
        t,
      ];
    }),
    perSegment: 5,
  });
  g.save();
  traceOutline({ g, samples });
  const ink = coat.palette.tail[0];
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.lineJoin = "round";
  for (const d of [8, 4, 2]) {
    g.lineWidth = d * k;
    g.globalAlpha = 0.16 * opacity;
    g.stroke();
  }
  g.globalAlpha = 0.9 * opacity;
  g.fill();
  g.clip();
  const tabby = cat.look.pattern === "tabby";
  const tip = samples.at(-1);
  if (tip && tabby)
    dab({
      g,
      x: tip[0],
      y: tip[1],
      r: k * 18,
      color: coat.dark,
      alpha: 0.94 * opacity,
    });
  for (let i = 1; i < samples.length; i++) {
    const [x, y, r] = samples[i],
      p = samples[i - 1];
    const a = Math.atan2(y - p[1], x - p[0]);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    if (
      (tabby && i % 4 === 1) ||
      (cat.look.pattern === "calico" && i >= 13 && i <= 16)
    ) {
      g.scale(r, r);
      wash({
        g,
        color: tabby ? coat.dark : COAT_INKS.ginger,
        alpha: 0.76 * opacity,
        path: createPath("M-.7 -1.2 Q.1 0 -.5 1.2 L.4 1.2 Q.98 .2 .32 -1.3Z"),
        bleed: 0.18,
      });
    } else if (i % 2 === 0)
      dab({
        g,
        x: 0,
        y: -r * 0.9,
        r: 1.3 * r,
        color: "#fff1bf",
        alpha: 0.22 * opacity,
      });
    g.restore();
  }
  g.restore();
}

function body(options: CatPaint) {
  const { g, cat, coat, createPath, time, sunSide } = options;
  const { k, heading, head, headDir, build, sleepWeight: sleep } = cat;
  const { base, dark, palette } = coat;
  const { pattern } = cat.look;
  const local = ([x, y]: Vec4): Vec2 => [
    ((x - cat.x) * Math.cos(heading) + (y - cat.y) * Math.sin(heading)) / k,
    ((y - cat.y) * Math.cos(heading) - (x - cat.x) * Math.sin(heading)) / k,
  ];
  const [hx, hy] = local(head);
  const yaw = headDir - heading;
  const skull = ({ x, y }: { x: number; y: number }): Vec2 => [
    hx + x * Math.cos(yaw) - y * Math.sin(yaw),
    hy + x * Math.sin(yaw) + y * Math.cos(yaw),
  ];
  const ear = build.earScale * (1 - 0.23 * sleep);
  const earTilt = (s: number) =>
    Math.pow(0.5 + 0.5 * Math.sin(time * 2.65 + cat.phase + s * 3.76), 11) *
    4.2;
  const breath = 1 + 0.012 * Math.sin(time * 2 + cat.phase);
  const fur = build.fluff * 1.2;
  const spine = cat.spine.map(local);
  const stand = Math.min(1, Math.max(0, (spine[4][0] - spine[0][0] - 58) / 82));
  const reach = Math.max(0, 1 - cat.headH / Math.max(1, cat.poseHeadH));
  function flank(s: number): Vec2[] {
    const at = ({
      i,
      r,
      x = 0,
    }: {
      i: number;
      r: number;
      x?: number;
    }): Vec2 => [spine[i][0] + x, spine[i][1] + s * (r + fur) * breath];
    const join = skull({ x: -19, y: 27 * s });
    const throat = at({ i: 4, r: 29, x: 0 });
    return [
      at({ i: 0, r: 21 + 6 * (1 - stand), x: -24 - 9 * (1 - stand) }),
      at({ i: 0, r: 34 + 14 * (1 - stand), x: -7 - 7 * (1 - stand) }),
      at({ i: 1, r: 41 + 10 * (1 - stand) }),
      at({ i: 2, r: 35 + 10 * (1 - stand) }),
      at({ i: 3, r: 40 - (1 - stand) * 7 }),
      [throat[0] * 0.78 + join[0] * 0.22, throat[1] * 0.78 + join[1] * 0.22],
      [
        throat[0] * 0.34 + join[0] * 0.66,
        throat[1] * 0.34 + join[1] * 0.66 - s * (2 + reach * 3),
      ],
      skull({ x: -18, y: 28 * s }),
      skull({ x: -25 * ear, y: s * 36 * ear }),
      skull({ x: (-31 + earTilt(s)) * ear, y: s * 47 * ear }),
      skull({ x: -19 * ear, y: s * 46 * ear }),
      skull({ x: -5, y: s * 40 }),
      skull({ x: 2, y: s * 36 }),
      skull({ x: 9, y: s * 36 }),
      skull({ x: 16, y: s * 31 }),
      skull({ x: 21, y: s * 21 }),
      skull({ x: 27, y: s * 14 }),
      skull({ x: 30, y: s * 8 }),
    ];
  }
  const standing: Vec2[] = [
    [spine[0][0] - 30 - 11 * (1 - stand), spine[0][1]],
    ...flank(-1),
    skull({ x: 30, y: 0 }),
    ...flank(1).toReversed(),
  ];
  const outline = contour({
    path: createPath(),
    points: standing.map(([x, y], i): Vec2 => {
      const angle = (i / standing.length) * Math.PI * 2 + Math.PI;
      const r =
        1 +
        0.049 * Math.sin(angle * 3 + 1.2) -
        0.17 * Math.pow(Math.max(0, Math.cos(angle - 0.26)), 7);
      return [
        x * (1 - sleep) + (Math.cos(angle) * 74 * r - 4) * sleep,
        y * (1 - sleep) + Math.sin(angle) * 71 * r * sleep * breath,
      ];
    }),
  });
  const worldTransform = g.getTransform();
  g.save();
  g.translate(cat.x, cat.y);
  g.rotate(heading);
  g.scale(k, k);
  const wetness = 2.4 * (0.35 + Math.min(1, cat.spine[2][3] / 42)) + 0.5 * fur;
  const side = Math.cos(heading) + sunSide * Math.sin(heading);
  const color = g.createLinearGradient(0, -52, 0, 52);
  color.addColorStop(0, coat.shadow);
  color.addColorStop(0.08, side > 0 ? base : coat.shadow);
  color.addColorStop(0.44, base);
  color.addColorStop(0.92, side > 0 ? coat.shadow : base);
  color.addColorStop(1, coat.shadow);
  wash({ g, color, alpha: 0.93, path: outline, bleed: wetness });
  g.save();
  g.clip(outline);
  const a = spine[0][0],
    span = spine[4][0] - a;
  g.save();
  g.translate(a, spine[0][1]);
  g.rotate(Math.atan2(spine[4][1] - spine[0][1], span));
  g.scale(Math.max(0.44, Math.hypot(span, spine[4][1] - spine[0][1]) / 140), 1);
  g.translate(84, 0);
  if (pattern === "tabby" && sleep < 0.99)
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      for (let i = 0; i < 11; i++) {
        const x = -91 + i * 15 + s * 3;
        const y = 14 + Math.sin(i * 4 + s) * 6;
        const bend = Math.sin(i * 0.6) * 7 + 5;
        wash({
          g,
          color: dark,
          alpha: (1 - sleep) * 0.53,
          path: createPath(
            `M${x - 8} 48 Q${x - 3} 30 ${x + bend} ${y} Q${x + 5} 32 ${x + 6} 48Z`
          ),
          bleed: 1.9,
        });
        if (i % 3 === 0)
          dab({
            g,
            x: x + 6,
            y: 23,
            r: 4,
            color: dark,
            alpha: 0.48 * (1 - sleep),
          });
      }
      g.restore();
    }
  if (pattern === "calico") {
    for (const [d, c] of [
      [
        "M-115 34 Q-60 29 -65 8 C-65 -11 -47 -6 -45 -17 S-15 -23 -31 -59 L-140 -44Z",
        palette.spine[0],
      ],
      [
        "M-75 55 C-75 12 -48 34 -48 10 C-45 -6 -31 1 -20 -9 C-6 -13 -6 9 5 11 S16 42 6 56Z",
        COAT_INKS.ginger,
      ],
      [
        "M-8 -52 Q-11 -12 11 -15 C32 -12 12 -1 34 1 S57 -34 79 -35 L59 -60Z",
        COAT_INKS.ginger,
      ],
      ["M23 50 Q10 18 36 21 C48 15 45 2 68 7 L96 40Z", palette.spine[0]],
    ])
      wash({ g, color: c, alpha: 0.95, path: createPath(d), bleed: 3 });
    dab({ g, x: 11, y: -23, r: 14, color: palette.spine[0], alpha: 0.8 });
  }
  if (palette.belly) {
    const belly =
      pattern === "tuxedo"
        ? "M88 -12 Q61 -34 51 -23 Q47 -29 39 -21 T17 -10 Q-11 -4 -37 -12 C-70 -22 -88 17 -45 14 Q-13 8 4 14 T46 26 Q62 35 86 14 Q96 0 88 -12Z"
        : "M-86 -2 Q-76 -19 -43 -14 T10 -18 Q51 -24 88 -15 L92 13 Q66 20 31 16 Q-3 22 -28 14 T-78 9Z";
    wash({
      g,
      color: palette.belly,
      alpha: pattern === "calico" ? 0.18 : pattern === "tuxedo" ? 0.97 : 0.7,
      path: createPath(belly),
      bleed: 6,
    });
  }
  g.restore();
  if (palette.belly && pattern !== "calico") {
    const [x, y] = spine[4];
    wash({
      g,
      color: palette.belly,
      alpha: pattern === "tuxedo" ? 0.98 : 0.66,
      path: contour({
        path: createPath(),
        points: [
          [x - 26, y - 8],
          [x, y - (pattern === "tuxedo" ? 22 : 15)],
          skull({ x: -8, y: -10 }),
          skull({ x: 20, y: -8 }),
          skull({ x: 24, y: 0 }),
          skull({ x: 20, y: 8 }),
          skull({ x: -8, y: 10 }),
          [x, y + (pattern === "tuxedo" ? 22 : 14)],
          [x - 26, y + 8],
        ],
      }),
      bleed: 6,
    });
  }
  if (sleep > 0.01) {
    wash({ g, color: base, alpha: sleep, path: outline });
    if (pattern === "tabby" || pattern === "calico") {
      for (let i = 0; i < 15; i++) {
        g.save();
        g.rotate(0.94 + i * 0.282 + Math.sin(i * 3) * 0.036);
        if (pattern === "tabby")
          wash({
            g,
            color: dark,
            alpha: 0.62 * sleep,
            path: createPath(
              `M93 -12 Q63 -12 ${46 + Math.sin(i * 1.4) * 12} 6 Q67 1 88 4Z`
            ),
            bleed: 2.6,
          });
        else if (i % 4 === 0)
          dab({
            g,
            x: 59,
            y: 0,
            r: 39,
            color: i % 8 === 0 ? palette.head : COAT_INKS.ginger,
            alpha: 0.94 * sleep,
          });
        g.restore();
      }
    }
    wash({
      g,
      color: coat.shadow,
      alpha: 0.42 * sleep,
      path: createPath("M-55 42 Q-13 65 31 21 Q-2 80 -55 42Z"),
      bleed: 5,
    });
    wash({
      g,
      color: coat.shadow,
      alpha: sleep * 0.48,
      path: createPath("M-20 -52 Q34 -46 49 -12 Q39 0 28 17 Q19 -34 -20 -52Z"),
      bleed: 4,
    });
    dab({ g, x: 24, y: 13, r: 49, color: coat.shadow, alpha: 0.93 * sleep });
  }
  g.globalAlpha = 1;
  g.drawImage(coat.texture, -120, -80, 320, 160);
  g.translate(hx, hy);
  g.rotate(yaw);
  if (sleep > 0.01) {
    const tucked = contour({
      path: createPath(),
      points: [
        [-23, 0],
        [-18, -23],
        [-25, -38],
        [-9, -35],
        [2, -31],
        [13, -32],
        [21, -19],
        [30, -9],
        [30, 8],
        [21, 18],
        [14, 30],
        [4, 35],
        [-10, 34],
        [-24, 40],
        [-18, 19],
      ],
    });
    wash({
      g,
      color: pattern === "calico" ? palette.head : base,
      alpha: sleep,
      path: tucked,
      bleed: 3,
    });
    wash({
      g,
      color: coat.shadow,
      alpha: 0.62 * sleep,
      path: createPath(
        "M-13 -24 Q4 -18 10 -12 L-1 -24Z M-13 24 Q4 18 10 12 L-1 24Z"
      ),
      bleed: 2,
    });
    dab({
      g,
      x: 12,
      y: 0,
      r: 28,
      color: palette.belly ?? base,
      alpha: 0.86 * sleep,
    });
  }
  if (pattern === "colorpoint")
    dab({ g, x: 12, y: 0, r: 44, color: palette.ears, alpha: 0.9 });
  if (pattern === "calico") {
    wash({
      g,
      color: palette.head,
      alpha: 0.95,
      path: createPath("M-32 -48 Q-32 -13 -7 -17 T23 -6 L37 -41Z"),
      bleed: 4,
    });
    wash({
      g,
      color: COAT_INKS.ginger,
      alpha: 0.9,
      path: createPath("M-39 48 Q-17 4 2 10 Q22 18 33 6 L45 45Z"),
      bleed: 4,
    });
  }
  for (const s of [-1, 1]) {
    g.save();
    g.scale(1, s);
    wash({
      g,
      color: pattern === "colorpoint" ? palette.ears : dark,
      alpha: 0.63,
      path: createPath(
        `M-9 23 Q-18 25 ${(-31 + earTilt(s)) * ear} ${46 * ear} Q-13 44 0 33 Q-6 34 -9 23Z`
      ),
      bleed: 1.5,
    });
    wash({
      g,
      color: "#f29a8c",
      alpha: 0.62,
      path: createPath(
        `M-12 28 Q-17 30 ${(-26 + earTilt(s)) * ear} ${43 * ear} Q-16 42 -6 35 Q-12 33 -12 28Z`
      ),
      bleed: 1,
    });
    if (pattern === "tabby") {
      wash({
        g,
        color: dark,
        alpha: 0.58,
        path: createPath(
          "M-12 36 Q-3 25 9 17 Q2 30 3 38Z M6 39 Q14 26 17 18 L18 31Z"
        ),
        bleed: 2,
      });
    }
    dab({
      g,
      x: 19,
      y: 8,
      r: 15,
      color: "#fff0d2",
      alpha: 0.56 + 0.24 * reach,
    });
    wash({
      g,
      color: "#ffe5c2",
      alpha: 0.42,
      path: createPath("M12 6 Q19 0 28 4 Q27 14 16 18 Q20 13 12 6Z"),
      bleed: 3,
    });
    if (sleep > 0.05)
      wash({
        g,
        color: "#582c38",
        alpha: 0.86 * sleep,
        path: createPath("M9 12 Q6 18 12 24 Q3 19 9 12Z"),
        bleed: 0.6,
      });
    g.restore();
  }
  g.restore();
  const opacity = 1 - smoothstep(2, 8, cat.tailHeights.base);
  if (opacity > 0) {
    g.clip(outline);
    g.setTransform(worldTransform);
    tail({ ...options, opacity });
  }
  g.restore();
}

function muzzle(options: CatPaint) {
  const { g, cat, coat, frost, createPath } = options;
  const reach = Math.max(0, 1 - cat.headH / Math.max(1, cat.poseHeadH));
  g.save();
  g.translate(cat.head[0], cat.head[1]);
  g.rotate(cat.headDir);
  g.scale(cat.k, cat.k);
  const clarity = frost ? 0.48 + 0.32 * reach : 1;
  const alpha = Math.max(0.36, 1 - cat.headH / 90) * clarity;
  const ink = coat.palette.nose;
  wash({
    g,
    color: ink,
    alpha: 0.55 * clarity + 0.45 * alpha,
    path: createPath("M31 -4 Q33 -.4 31 4 Q27 4 25 0 Q27 -4 31 -4Z"),
    bleed: 0.85,
  });
  g.strokeStyle = "#512739";
  g.lineWidth = 1.2;
  g.globalAlpha = 0.81 * alpha;
  g.stroke(createPath("M26 0 L22 0 Q18 -3 18 -8 M22 0 Q18 3 18 8"));
  for (const s of [-1, 1]) {
    g.save();
    g.scale(1, s);
    const darkCoat =
      coat.base === COAT_INKS.black || coat.base === COAT_INKS.charcoal;
    for (let j = 0; j < 6; j++) {
      const wiggle =
        Math.sin(cat.phase + options.time * 1.7 + j * 0.61 + s) * 1.5;
      const x = 22 - j * 0.96,
        y = 8 + j * 1.22;
      const tipX = 43 - j * 10.5 + reach * 3 + wiggle;
      const tipY = 44 + Math.sin(j * 0.78 + s * 0.14) * 13;
      const bend = 31 - j * 4.25;
      const pigment = darkCoat ? "#fff4d8" : "#643b40";
      const filaments = g.createLinearGradient(x, y, tipX, tipY);
      filaments.addColorStop(0, pigment + "88");
      filaments.addColorStop(0.5, pigment);
      filaments.addColorStop(1, pigment + "1a");
      wash({
        g,
        color: filaments,
        alpha: alpha * 0.87,
        path: createPath(
          `M${x} ${y} Q${bend} 31 ${tipX} ${tipY} Q${bend - 1.1} 31 ${x - 0.72} ${y}Z`
        ),
      });
      dab({ g, x, y, r: 1.05, color: pigment, alpha: 0.65 * alpha });
    }
    g.restore();
  }
  g.restore();
}

function footOutline(createPath: CatPaint["createPath"]) {
  return contour({
    path: createPath(),
    points: [
      [-15, 0],
      [-9, -11],
      [0, -13],
      [8, -15],
      [12, -11],
      [17, -7],
      [18, -1],
      [17, 6],
      [13, 10],
      [8, 14],
      [-2, 13],
      [-10, 9],
    ],
  });
}

function drawLeg(
  options: CatPaint & { index: number; overHeight?: number; shared?: boolean }
) {
  const { g, cat, coat, unitPx, createPath } = options;
  const { k, look } = cat;
  const compress = 1 - cat.soleWeight * 0.28;
  const i = options.index;
  const leg = cat.legs[i];
  const { x, y, h, side, pawAngle } = leg;
  const [a, b] = leg.hock ?? leg.attach;
  const l = Math.hypot(x - a, y - b) / k;
  const angle = Math.atan2(y - b, x - a);
  const r = leg.front ? 14 : 18;
  const color =
    look.pattern === "calico" ? coat.palette.thighs[i % 2] : coat.base;
  const contact = Math.exp(-h * 0.2);
  g.save();
  g.translate(a, b);
  g.rotate(angle);
  g.scale(k, k);
  const length = Math.hypot(l, h - leg.attach[2]);
  const along =
    (length ** 2 + UPPER_FORELEG ** 2 - LOWER_FORELEG ** 2) /
    (2 * Math.max(length, 1));
  const elbowX = l * Math.max(0.3, along / Math.max(length, 1));
  const elbowY = leg.front
    ? side *
      Math.min(
        11,
        Math.sqrt(Math.max(0, UPPER_FORELEG ** 2 - along ** 2)) * 0.45
      ) *
      smoothstep(18, 50, l)
    : 0;
  const limb = createPath(
    elbowY === 0
      ? `M${-r} 0 C${-r} ${-r * 1.2} ${l * 0.41} ${-r} ${l} -10 Q${l + 8} 0 ${l} 10 C${l * 0.33} 10 ${-r * 0.5} ${r * 1.6} ${-r} 0Z`
      : `M-14 0 Q-12 -21 ${elbowX} ${elbowY - 12} Q${elbowX + 8} ${elbowY - 11} ${l} -9 Q${l + 8} 0 ${l} 9 Q${elbowX + 8} ${elbowY + 11} ${elbowX} ${elbowY + 12} Q-12 21 -14 0Z`
  );
  if (options.overHeight !== undefined) {
    const lift = leg.hock?.[3] ?? leg.attach[2];
    const start =
      lift > options.overHeight
        ? (l * (lift - options.overHeight)) / (lift - h)
        : 0;
    const mask = g.createLinearGradient(start - 2, 0, start + 2, 0);
    mask.addColorStop(0, "#0000");
    mask.addColorStop(1, "#000");
    g.fillStyle = mask;
    g.fill(limb);
  } else {
    if (options.shared && leg.front && l > r) {
      g.save();
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = "white";
      g.fill(limb);
      g.restore();
    }
    const fade = g.createLinearGradient(-r, 0, l, 0);
    fade.addColorStop(0, color + "00");
    fade.addColorStop(0.5, color + "d0");
    fade.addColorStop(1, coat.palette.lowerLeg);
    wash({ g, color: fade, alpha: 0.95, path: limb, bleed: 3 });
    if (look.pattern === "tabby" && l > 14) {
      g.save();
      g.clip(limb);
      g.translate(0, elbowY * 0.72);
      g.scale(l / 30, side);
      wash({
        g,
        color: coat.dark,
        alpha: 0.47,
        path: createPath(
          "M0 13 Q4 4 3 -6 Q11 3 8 12Z M12 13 Q15 4 13 -4 Q21 3 19 12Z"
        ),
        bleed: 1.6,
      });
      g.restore();
    }
    if (look.pattern === "tuxedo" || look.pattern === "colorpoint") {
      const c = coat.palette.sock;
      const sock = g.createLinearGradient(0, 0, l + 1, 0);
      sock.addColorStop(0.28, c + "00");
      sock.addColorStop(0.66, c);
      wash({ g, color: sock, alpha: 1, path: limb, bleed: 2 });
    }
  }
  g.restore();
  g.save();
  g.translate(x, y);
  g.rotate(pawAngle);
  g.scale(k, k);
  if (options.overHeight === undefined)
    dab({
      g,
      x: -4,
      y: 2,
      r: 23,
      color: coat.shadow,
      alpha: 0.31 + contact * 0.34,
    });
  g.scale(
    (0.93 + 0.07 * contact) * compress,
    (0.86 + 0.14 * contact) * compress
  );
  const foot = footOutline(createPath);
  if (options.overHeight !== undefined) {
    g.fillStyle = "#000";
    g.fill(foot);
    g.globalAlpha = 0.35;
    g.strokeStyle = "#000";
    g.lineWidth = 3;
    g.stroke(foot);
    g.restore();
    return;
  }
  wash({
    g,
    color: coat.palette.sock,
    alpha: 0.84 + 0.15 * contact,
    path: foot,
    bleed: 1.2 + h * 0.22,
  });
  g.restore();
  drawPads({
    draw: { g, unitPx },
    x,
    y,
    angle: pawAngle,
    k: k * 0.89 * compress,
    h: h * 0.5,
    color: coat.palette.pads[i],
    alpha: leg.padVisibility * (0.86 + 0.14 * contact),
  });
}

function paintBody(
  options: CatPaint & { resources: SceneResources; span: number; reach: number }
) {
  const { resources, span } = options;
  const { g, cat, sunSide } = options;
  g.save();
  g.save();
  g.translate(cat.x - sunSide * cat.k * 8, cat.y + 8 * cat.k);
  g.rotate(cat.heading);
  g.scale(cat.k, cat.k * 0.52);
  dab({ g, x: 0, y: 0, r: 135, color: "#6a4855", alpha: 0.24 });
  g.restore();
  tail({ ...options, opacity: 1 });
  body(options);

  if (options.frost) {
    const { canvas: sheet, g: buffer } = resources.diffusion;
    const size = Math.round(
      ((153 + 76 * cat.sleepWeight) * options.reach) / (228 * cat.k)
    );
    if (size > sheet.width)
      sheet.width = sheet.height = Math.ceil(size / 64) * 64;
    buffer.imageSmoothingQuality = "medium";
    buffer.clearRect(0, 0, sheet.width, sheet.height);
    buffer.drawImage(g.canvas, 0, 0, span, span, 0, 0, size, size);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, span, span);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "medium";
    g.drawImage(sheet, 0, 0, size, size, 0, 0, span, span);
    g.restore();
  }
  g.restore();
}

type CatLayer = {
  paint: Omit<CatPaint, "g">;
  height: number;
  reach: number;
  grainInset: number;
  left: number;
  top: number;
  span: number;
};

function overlappingLayers(layers: CatLayer[]) {
  const groups: CatLayer[][] = [];
  const pending = new Set(layers);
  for (const first of pending) {
    pending.delete(first);
    const group = [first];
    for (const layer of group) {
      for (const next of pending) {
        if (
          next.left >= layer.left + layer.span ||
          layer.left >= next.left + next.span ||
          next.top >= layer.top + layer.span ||
          layer.top >= next.top + next.span
        )
          continue;
        pending.delete(next);
        group.push(next);
      }
    }
    groups.push(group);
  }
  return groups;
}

function compareDepth(a: CatLayer, b: CatLayer) {
  return (
    b.height - a.height ||
    (a.paint.cat.userId < b.paint.cat.userId
      ? -1
      : a.paint.cat.userId > b.paint.cat.userId
        ? 1
        : 0)
  );
}

function clearHead({ g, cat }: Pick<CatPaint, "g" | "cat">) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.translate(cat.head[0], cat.head[1]);
  g.rotate(cat.headDir);
  g.scale(cat.k, cat.k);
  const skull = g.createRadialGradient(1, 0, 28, 1, 0, 34);
  skull.addColorStop(0, "#000");
  skull.addColorStop(1, "#0000");
  g.fillStyle = skull;
  g.fillRect(-34, -34, 70, 68);
  g.restore();
}

function protectPaws({
  g,
  layer,
  x,
  y,
  h,
  radius,
  root,
}: {
  g: AnyContext;
  layer: CatLayer;
  x: number;
  y: number;
  h: number;
  radius: number;
  root?: [number, number, number];
}) {
  const { cat, createPath } = layer.paint;
  for (const leg of cat.legs) {
    if (
      Math.abs(leg.x - x) > radius + 20 * cat.k ||
      Math.abs(leg.y - y) > radius + 20 * cat.k
    )
      continue;
    let contactHeight = h;
    if (root) {
      const dx = root[0] - x,
        dy = root[1] - y;
      const t = Math.min(
        1,
        Math.max(
          0,
          ((leg.x - x) * dx + (leg.y - y) * dy) / Math.max(1, dx * dx + dy * dy)
        )
      );
      contactHeight += t * (root[2] - h);
    }
    if (leg.h > contactHeight) continue;
    const view = g.getTransform();
    const contact = Math.exp(-leg.h * 0.2);
    const k = cat.k * (1 - cat.soleWeight * 0.28);
    g.translate(leg.x, leg.y);
    g.rotate(leg.pawAngle);
    g.scale((0.93 + 0.07 * contact) * k, (0.86 + 0.14 * contact) * k);
    const outside = footOutline(createPath);
    outside.rect(-1024, -1024, 2048, 2048);
    g.clip(outside, "evenodd");
    g.setTransform(view);
  }
}

function clearContacts({
  g,
  paint,
  layer,
  scale,
}: {
  g: AnyContext;
  paint: CatLayer["paint"];
  layer: CatLayer;
  scale: number;
}) {
  const { cat } = layer.paint;
  const { height } = layer;
  const other = paint.cat;
  const reach = layer.span / (2 * scale);

  if (
    other.headH < height &&
    Math.abs(other.head[0] - cat.x) < reach + 35 * other.k &&
    Math.abs(other.head[1] - cat.y) < reach + 35 * other.k
  ) {
    g.save();
    protectPaws({
      g,
      layer,
      x: other.head[0],
      y: other.head[1],
      h: other.headH,
      radius: 35 * other.k,
    });
    clearHead({ g, cat: other });
    g.restore();
  }
  for (const [index, leg] of other.legs.entries()) {
    if (leg.h >= height) continue;
    const [x, y] = leg.hock ?? leg.attach;
    const bound = reach + 22 * other.k;
    if (
      Math.min(x, leg.x) > cat.x + bound ||
      Math.max(x, leg.x) < cat.x - bound ||
      Math.min(y, leg.y) > cat.y + bound ||
      Math.max(y, leg.y) < cat.y - bound
    )
      continue;
    g.save();
    g.globalCompositeOperation = "destination-out";
    protectPaws({
      g,
      layer,
      x: leg.x,
      y: leg.y,
      h: leg.h,
      radius: Math.hypot(x - leg.x, y - leg.y) + 22 * other.k,
      root: [x, y, leg.hock?.[3] ?? leg.attach[2]],
    });
    drawLeg({ ...paint, g, index, overHeight: height });
    g.restore();
  }
}

export function drawCats(options: {
  draw: DrawContext;
  cats: { cat: DerivedCat; palette: CoatPalette; reach?: number }[];
  resources: SceneResources;
  time: number;
  sunSide: number;
  dpr: number;
  frost: boolean;
}) {
  const {
    draw: { g, unitPx },
    resources,
    time,
    sunSide,
    dpr,
    frost,
  } = options;
  const { canvas: sheet, g: ink } = resources.layer;
  const scale = Math.min(unitPx * (unitPx < 1 ? Math.min(1.12, dpr) : dpr), 5);
  const layers = options.cats.map(
    ({ cat, palette, reach = getCatReach(cat) }) => {
      const base =
        cat.look.pattern === "calico" ? COAT_INKS.white : palette.spine[0];
      const coat = {
        palette,
        base,
        dark: mixHex({ from: base, to: "#341c29", amount: 0.64 }),
        shadow: mixHex({ from: base, to: "#403552", amount: 0.41 }),
        texture: resources.fur,
      };
      const radius = Math.ceil(reach * scale);
      const height =
        cat.spine.reduce((total, point) => total + point[3], 0) /
        cat.spine.length;
      const paint = {
        cat,
        coat,
        unitPx,
        time,
        sunSide,
        frost,
        createPath: resources.createPath,
      };
      return {
        paint,
        height,
        reach,
        grainInset: radius - Math.ceil(228 * cat.k * scale),
        left: Math.round(cat.x * scale) - radius,
        top: Math.round(cat.y * scale) - radius,
        span: 2 * radius,
      };
    }
  );

  function paintLayer(layer: CatLayer) {
    const { paint, left, top, span } = layer;
    if (sheet.width < span || sheet.height < span)
      sheet.width = sheet.height = Math.ceil(span / 64) * 64;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, sheet.width, sheet.height);
    ink.setTransform(scale, 0, 0, scale, -left, -top);
    paintBody({ ...paint, g: ink, resources, span, reach: layer.reach });
  }

  function grain(layer: CatLayer) {
    const scalePx = scale / unitPx;
    const { grainInset, span } = layer;
    ink.save();
    ink.setTransform(scalePx, 0, 0, scalePx, grainInset, grainInset);
    ink.globalCompositeOperation = "destination-out";
    ink.globalAlpha = 0.62;
    ink.fillStyle =
      ink.createPattern(resources.grain, "repeat") ?? "transparent";
    ink.fillRect(
      -grainInset / scalePx,
      -grainInset / scalePx,
      span / scalePx,
      span / scalePx
    );
    ink.restore();
  }

  for (const group of overlappingLayers(layers)) {
    const shared = group.length > 1;
    const { canvas, g: target } = shared ? resources.overlap : resources.layer;
    let { left, top, span: width, span: height } = group[0];
    if (shared) {
      const view = g.getTransform();
      const pixelScale = scale / view.a;
      const originX = Math.floor(Math.min(...group.map((layer) => layer.left)));
      const originY = Math.floor(Math.min(...group.map((layer) => layer.top)));
      left = Math.max(Math.floor(-view.e * pixelScale) - 64, originX);
      top = Math.max(Math.floor(-view.f * pixelScale) - 64, originY);
      const right = Math.min(
        (g.canvas.width - view.e) * pixelScale + 64,
        Math.max(...group.map((layer) => layer.left + layer.span))
      );
      const bottom = Math.min(
        (g.canvas.height - view.f) * pixelScale + 64,
        Math.max(...group.map((layer) => layer.top + layer.span))
      );
      width = Math.ceil(right - left);
      height = Math.ceil(bottom - top);
      if (width <= 0 || height <= 0) continue;
      if (canvas.width < width) canvas.width = 64 * Math.ceil(width / 64);
      if (canvas.height < height) canvas.height = 64 * Math.ceil(height / 64);
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.clearRect(0, 0, canvas.width, canvas.height);
      target.setTransform(scale, 0, 0, scale, -left, -top);
    }
    const ordered = group.toSorted(compareDepth);
    for (const [i, layer] of ordered.entries()) {
      const { paint, span } = layer;
      paintLayer(layer);
      const contact = { ...paint, g: ink };
      for (const index of paint.cat.legs.keys())
        drawLeg({ ...contact, index, shared });
      muzzle(contact);
      if (!shared) {
        grain(layer);
        continue;
      }
      if (i > 0 && paint.cat.headH > ordered[i - 1].height) {
        const { cat } = paint;
        ink.save();
        protectPaws({
          g: ink,
          layer,
          x: cat.head[0],
          y: cat.head[1],
          h: ordered[i - 1].height,
          radius: 32 * cat.k,
        });
        ink.beginPath();
        ink.arc(cat.head[0], cat.head[1], 32 * cat.k, 0, Math.PI * 2);
        ink.clip();
        ink.globalCompositeOperation = "destination-out";
        ink.setTransform(1, 0, 0, 1, left - layer.left, top - layer.top);
        const radius = Math.ceil(32 * cat.k * scale) + 1;
        const x = Math.floor(cat.head[0] * scale - left) - radius;
        const y = Math.floor(cat.head[1] * scale - top) - radius;
        const size = radius * 2;
        for (let pass = 0; pass < 3; pass++)
          ink.drawImage(canvas, x, y, size, size, x, y, size, size);
        ink.restore();
      }
      for (const other of ordered.slice(0, i)) {
        clearContacts({ g: ink, paint: other.paint, layer, scale });
      }
      target.save();
      target.setTransform(1, 0, 0, 1, layer.left - left, layer.top - top);
      function stamp() {
        target.drawImage(sheet, 0, 0, span, span, 0, 0, span, span);
      }
      if (i > 0) {
        target.globalCompositeOperation = "destination-out";
        stamp();
        stamp();
        target.globalCompositeOperation = "source-over";
      }
      grain(layer);
      stamp();
      target.restore();
    }
    g.save();
    g.globalCompositeOperation = "multiply";
    g.drawImage(
      canvas,
      0,
      0,
      width,
      height,
      left / scale,
      top / scale,
      width / scale,
      height / scale
    );
    g.restore();
  }
}
