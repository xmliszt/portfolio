const ARCS_DEG = [15, -9, 5, -2.5, 1, 0];
const HALF_PERIOD_MS = 260;

type Swing = { cancel(): void; finished: Promise<Animation | void> };

type Lantern = {
  getCTM(): Pick<DOMMatrix, "a" | "b"> | null;
  getAnimations(): Pick<Animation, "cancel">[];
  animate(_frames: Keyframe[], _durationMs: number): Swing;
};

export function swingLantern(options: {
  lantern: Lantern | undefined | null;
  reducedMotion: EventTarget & { matches: boolean };
}) {
  if (!options.lantern || options.reducedMotion.matches) return;

  const matrix = options.lantern.getCTM();
  const angleDeg = (Math.atan2(matrix?.b ?? 0, matrix?.a ?? 1) * 180) / Math.PI;
  const firstArcMs =
    (HALF_PERIOD_MS / 2) * (1 + Math.abs(angleDeg) / ARCS_DEG[0]);
  const durationMs = firstArcMs + (ARCS_DEG.length - 1) * HALF_PERIOD_MS;
  const direction = angleDeg > 0 ? -1 : 1;
  options.lantern.getAnimations().forEach((animation) => animation.cancel());
  const swing = options.lantern.animate(
    [
      {
        transform: `rotate(${angleDeg}deg)`,
        easing: "cubic-bezier(.2,.6,.4,1)",
      },
      ...ARCS_DEG.map((degrees, index) => ({
        transform: `rotate(${degrees * direction}deg)`,
        offset: (firstArcMs + index * HALF_PERIOD_MS) / durationMs,
        easing: "cubic-bezier(.4,0,.55,1)",
      })),
    ],
    durationMs
  );

  function stop() {
    swing.cancel();
  }
  function cleanup() {
    options.reducedMotion.removeEventListener("change", stop);
  }
  options.reducedMotion.addEventListener("change", stop);
  void swing.finished.then(cleanup, cleanup);
}
