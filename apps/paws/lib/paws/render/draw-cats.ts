import { COAT_INKS } from "@/lib/paws/cat-look";
import { drawPads } from "@/lib/paws/render/draw-pads";
import { sampleCurve } from "@/lib/paws/render/sample-curve";
import { traceOutline } from "@/lib/paws/render/trace-outline";
import type { Vec2, Vec4 } from "@/lib/paws/sim/cat-poses";
import type { DerivedCat } from "@/lib/paws/sim/derive-cat";

import type { SceneResources } from "./create-scene-resources";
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
function wash(
  g: AnyContext,
  color: Pigment,
  alpha: number,
  path: Path2D,
  bleed = 0
) {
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

function dab(
  g: AnyContext,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  const shade = g.createRadialGradient(x, y, 0, x, y, r);
  shade.addColorStop(0, color);
  shade.addColorStop(0.5, color + "90");
  shade.addColorStop(1, color + "00");
  g.globalAlpha = alpha;
  g.fillStyle = shade;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}

function contour(path: Path2D, points: Vec2[]) {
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

function tail({ g, cat, coat, createPath }: CatPaint) {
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
    g.globalAlpha = 0.16;
    g.stroke();
  }
  g.globalAlpha = 0.9;
  g.fill();
  g.clip();
  const tabby = cat.look.pattern === "tabby";
  const tip = samples.at(-1);
  if (tip && tabby) dab(g, tip[0], tip[1], k * 18, coat.dark, 0.94);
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
      wash(
        g,
        tabby ? coat.dark : COAT_INKS.ginger,
        0.76,
        createPath("M-.7 -1.2 Q.1 0 -.5 1.2 L.4 1.2 Q.98 .2 .32 -1.3Z"),
        0.18
      );
    } else if (i % 2 === 0) dab(g, 0, -r * 0.9, 1.3 * r, "#fff1bf", 0.22);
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
  const skull = (x: number, y: number): Vec2 => [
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
    const at = (i: number, r: number, x = 0): Vec2 => [
      spine[i][0] + x,
      spine[i][1] + s * (r + fur) * breath,
    ];
    const join = skull(-19, 27 * s);
    const throat = at(4, 29, 0);
    return [
      at(0, 21 + 6 * (1 - stand), -24 - 9 * (1 - stand)),
      at(0, 34 + 14 * (1 - stand), -7 - 7 * (1 - stand)),
      at(1, 41 + 10 * (1 - stand)),
      at(2, 35 + 10 * (1 - stand)),
      at(3, 40 - (1 - stand) * 7),
      [throat[0] * 0.78 + join[0] * 0.22, throat[1] * 0.78 + join[1] * 0.22],
      [
        throat[0] * 0.34 + join[0] * 0.66,
        throat[1] * 0.34 + join[1] * 0.66 - s * (2 + reach * 3),
      ],
      skull(-18, 28 * s),
      skull(-25 * ear, s * 36 * ear),
      skull((-31 + earTilt(s)) * ear, s * 47 * ear),
      skull(-19 * ear, s * 46 * ear),
      skull(-5, s * 40),
      skull(2, s * 36),
      skull(9, s * 36),
      skull(16, s * 31),
      skull(21, s * 21),
      skull(27, s * 14),
      skull(30, s * 8),
    ];
  }
  const standing: Vec2[] = [
    [spine[0][0] - 30 - 11 * (1 - stand), spine[0][1]],
    ...flank(-1),
    skull(30, 0),
    ...flank(1).toReversed(),
  ];
  const outline = contour(
    createPath(),
    standing.map(([x, y], i): Vec2 => {
      const angle = (i / standing.length) * Math.PI * 2 + Math.PI;
      const r =
        1 +
        0.049 * Math.sin(angle * 3 + 1.2) -
        0.17 * Math.pow(Math.max(0, Math.cos(angle - 0.26)), 7);
      return [
        x * (1 - sleep) + (Math.cos(angle) * 74 * r - 4) * sleep,
        y * (1 - sleep) + Math.sin(angle) * 71 * r * sleep * breath,
      ];
    })
  );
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
  wash(g, color, 0.93, outline, wetness);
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
        wash(
          g,
          dark,
          (1 - sleep) * 0.53,
          createPath(
            `M${x - 8} 48 Q${x - 3} 30 ${x + bend} ${y} Q${x + 5} 32 ${x + 6} 48Z`
          ),
          1.9
        );
        if (i % 3 === 0) dab(g, x + 6, 23, 4, dark, 0.48 * (1 - sleep));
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
      wash(g, c, 0.95, createPath(d), 3);
    dab(g, 11, -23, 14, palette.spine[0], 0.8);
  }
  if (palette.belly) {
    const belly =
      pattern === "tuxedo"
        ? "M88 -12 Q61 -34 51 -23 Q47 -29 39 -21 T17 -10 Q-11 -4 -37 -12 C-70 -22 -88 17 -45 14 Q-13 8 4 14 T46 26 Q62 35 86 14 Q96 0 88 -12Z"
        : "M-86 -2 Q-76 -19 -43 -14 T10 -18 Q51 -24 88 -15 L92 13 Q66 20 31 16 Q-3 22 -28 14 T-78 9Z";
    wash(
      g,
      palette.belly,
      pattern === "calico" ? 0.18 : pattern === "tuxedo" ? 0.97 : 0.7,
      createPath(belly),
      6
    );
  }
  g.restore();
  if (palette.belly && pattern !== "calico") {
    const [x, y] = spine[4];
    wash(
      g,
      palette.belly,
      pattern === "tuxedo" ? 0.98 : 0.66,
      contour(createPath(), [
        [x - 26, y - 8],
        [x, y - (pattern === "tuxedo" ? 22 : 15)],
        skull(-8, -10),
        skull(20, -8),
        skull(24, 0),
        skull(20, 8),
        skull(-8, 10),
        [x, y + (pattern === "tuxedo" ? 22 : 14)],
        [x - 26, y + 8],
      ]),
      6
    );
  }
  if (sleep > 0.01) {
    wash(g, base, sleep, outline);
    if (pattern === "tabby" || pattern === "calico") {
      for (let i = 0; i < 15; i++) {
        g.save();
        g.rotate(0.94 + i * 0.282 + Math.sin(i * 3) * 0.036);
        if (pattern === "tabby")
          wash(
            g,
            dark,
            0.62 * sleep,
            createPath(
              `M93 -12 Q63 -12 ${46 + Math.sin(i * 1.4) * 12} 6 Q67 1 88 4Z`
            ),
            2.6
          );
        else if (i % 4 === 0)
          dab(
            g,
            59,
            0,
            39,
            i % 8 === 0 ? palette.head : COAT_INKS.ginger,
            0.94 * sleep
          );
        g.restore();
      }
    }
    wash(
      g,
      coat.shadow,
      0.42 * sleep,
      createPath("M-55 42 Q-13 65 31 21 Q-2 80 -55 42Z"),
      5
    );
    wash(
      g,
      coat.shadow,
      sleep * 0.48,
      createPath("M-20 -52 Q34 -46 49 -12 Q39 0 28 17 Q19 -34 -20 -52Z"),
      4
    );
    dab(g, 24, 13, 49, coat.shadow, 0.93 * sleep);
  }
  g.globalAlpha = 1;
  g.drawImage(coat.texture, -120, -80, 320, 160);
  g.translate(hx, hy);
  g.rotate(yaw);
  if (sleep > 0.01) {
    const tucked = contour(createPath(), [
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
    ]);
    wash(g, pattern === "calico" ? palette.head : base, sleep, tucked, 3);
    wash(
      g,
      coat.shadow,
      0.62 * sleep,
      createPath("M-13 -24 Q4 -18 10 -12 L-1 -24Z M-13 24 Q4 18 10 12 L-1 24Z"),
      2
    );
    dab(g, 12, 0, 28, palette.belly ?? base, 0.86 * sleep);
  }
  if (pattern === "colorpoint") dab(g, 12, 0, 44, palette.ears, 0.9);
  if (pattern === "calico") {
    wash(
      g,
      palette.head,
      0.95,
      createPath("M-32 -48 Q-32 -13 -7 -17 T23 -6 L37 -41Z"),
      4
    );
    wash(
      g,
      COAT_INKS.ginger,
      0.9,
      createPath("M-39 48 Q-17 4 2 10 Q22 18 33 6 L45 45Z"),
      4
    );
  }
  for (const s of [-1, 1]) {
    g.save();
    g.scale(1, s);
    wash(
      g,
      pattern === "colorpoint" ? palette.ears : dark,
      0.63,
      createPath(
        `M-9 23 Q-18 25 ${(-31 + earTilt(s)) * ear} ${46 * ear} Q-13 44 0 33 Q-6 34 -9 23Z`
      ),
      1.5
    );
    wash(
      g,
      "#f29a8c",
      0.62,
      createPath(
        `M-12 28 Q-17 30 ${(-26 + earTilt(s)) * ear} ${43 * ear} Q-16 42 -6 35 Q-12 33 -12 28Z`
      ),
      1
    );
    if (pattern === "tabby") {
      wash(
        g,
        dark,
        0.58,
        createPath(
          "M-12 36 Q-3 25 9 17 Q2 30 3 38Z M6 39 Q14 26 17 18 L18 31Z"
        ),
        2
      );
    }
    dab(g, 19, 8, 15, "#fff0d2", 0.56 + 0.24 * reach);
    wash(
      g,
      "#ffe5c2",
      0.42,
      createPath("M12 6 Q19 0 28 4 Q27 14 16 18 Q20 13 12 6Z"),
      3
    );
    if (sleep > 0.05)
      wash(
        g,
        "#582c38",
        0.86 * sleep,
        createPath("M9 12 Q6 18 12 24 Q3 19 9 12Z"),
        0.6
      );
    g.restore();
  }
  g.restore();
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
  const ink = cat.look.pads === "black" ? "#41202c" : "#b34253";
  wash(
    g,
    ink,
    0.55 * clarity + 0.45 * alpha,
    createPath("M31 -4 Q33 -.4 31 4 Q27 4 25 0 Q27 -4 31 -4Z"),
    0.85
  );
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
      wash(
        g,
        filaments,
        alpha * 0.87,
        createPath(
          `M${x} ${y} Q${bend} 31 ${tipX} ${tipY} Q${bend - 1.1} 31 ${x - 0.72} ${y}Z`
        )
      );
      dab(g, x, y, 1.05, pigment, 0.65 * alpha);
    }
    g.restore();
  }
  g.restore();
}

function footOutline(createPath: CatPaint["createPath"]) {
  return contour(createPath(), [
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
  ]);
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
  const limb = createPath(
    `M${-r} 0 C${-r} ${-r * 1.2} ${l * 0.41} ${-r} ${l} -10 Q${l + 8} 0 ${l} 10 C${l * 0.33} 10 ${-r * 0.5} ${r * 1.6} ${-r} 0Z`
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
    wash(g, fade, 0.95, limb, 3);
    if (look.pattern === "tabby" && l > 14) {
      g.save();
      g.scale(l / 30, side);
      wash(
        g,
        coat.dark,
        0.47,
        createPath(
          "M0 13 Q4 4 3 -6 Q11 3 8 12Z M12 13 Q15 4 13 -4 Q21 3 19 12Z"
        ),
        1.6
      );
      g.restore();
    }
    if (look.pattern === "tuxedo" || look.pattern === "colorpoint") {
      const c = coat.palette.sock;
      const sock = g.createLinearGradient(0, 0, l + 1, 0);
      sock.addColorStop(0.28, c + "00");
      sock.addColorStop(0.66, c);
      wash(g, sock, 1, limb, 2);
    }
  }
  g.restore();
  g.save();
  g.translate(x, y);
  g.rotate(pawAngle);
  g.scale(k, k);
  if (options.overHeight === undefined)
    dab(g, -4, 2, 23, coat.shadow, 0.31 + contact * 0.34);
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
  wash(g, coat.palette.sock, 0.84 + 0.15 * contact, foot, 1.2 + h * 0.22);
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
  options: CatPaint & { resources: SceneResources; span: number }
) {
  const { resources, span } = options;
  const { g, cat, sunSide } = options;
  g.save();
  g.save();
  g.translate(cat.x - sunSide * cat.k * 8, cat.y + 8 * cat.k);
  g.rotate(cat.heading);
  g.scale(cat.k, cat.k * 0.52);
  dab(g, 0, 0, 135, "#6a4855", 0.24);
  g.restore();
  if (cat.tailHeights.base > 5) tail(options);
  body(options);
  if (cat.tailHeights.base <= 5) tail(options);

  if (options.frost) {
    const { canvas: sheet, g: buffer } = resources.diffusion;
    const size = Math.round(153 + 76 * cat.sleepWeight);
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
  cats: { cat: DerivedCat; palette: CoatPalette }[];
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
  const layers = options.cats.map(({ cat, palette }) => {
    const base =
      cat.look.pattern === "calico" ? COAT_INKS.white : palette.spine[0];
    const coat = {
      palette,
      base,
      dark: mixHex({ from: base, to: "#341c29", amount: 0.64 }),
      shadow: mixHex({ from: base, to: "#403552", amount: 0.41 }),
      texture: resources.fur,
    };
    const reach = Math.ceil(228 * cat.k * scale);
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
      left: cat.x * scale - reach,
      top: cat.y * scale - reach,
      span: 2 * reach,
    };
  });

  function paintLayer(layer: CatLayer) {
    const { paint, left, top, span } = layer;
    if (sheet.width < span || sheet.height < span)
      sheet.width = sheet.height = Math.ceil(span / 64) * 64;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, sheet.width, sheet.height);
    ink.setTransform(scale, 0, 0, scale, -left, -top);
    paintBody({ ...paint, g: ink, resources, span });
  }

  for (const group of overlappingLayers(layers)) {
    const shared = group.length > 1;
    const { canvas, g: target } = shared ? resources.overlap : resources.layer;
    let { left, top, span: width, span: height } = group[0];
    let cropX = 0,
      cropY = 0;
    if (shared) {
      const view = g.getTransform();
      const pixelScale = scale / view.a;
      const originX = Math.floor(Math.min(...group.map((layer) => layer.left)));
      const originY = Math.floor(Math.min(...group.map((layer) => layer.top)));
      left = Math.max(Math.floor(-view.e * pixelScale) - 64, originX);
      top = Math.max(Math.floor(-view.f * pixelScale) - 64, originY);
      cropX = left - originX;
      cropY = top - originY;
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
      if (!shared) continue;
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
      stamp();
      target.restore();
    }
    const grainScale = scale / unitPx;
    target.setTransform(grainScale, 0, 0, grainScale, -cropX, -cropY);
    target.globalCompositeOperation = "destination-out";
    target.globalAlpha = 0.62;
    target.fillStyle =
      target.createPattern(resources.grain, "repeat") ?? "transparent";
    target.fillRect(
      cropX / grainScale,
      cropY / grainScale,
      width / grainScale,
      height / grainScale
    );
    target.globalCompositeOperation = "source-over";
    target.globalAlpha = 1;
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
