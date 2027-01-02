import type { SceneConfig } from "@/lib/laundromat/scene-config";

import { useDecorationPose } from "./use-decoration-pose";
type KumquatDrawingProps = {
  reaction?: number;
  reactionSettings: SceneConfig["details"]["decorationReaction"];
};
export function KumquatDrawing(props: KumquatDrawingProps) {
  const { pose, progress, reducedMotion } = useDecorationPose({
    reaction: props.reaction,
    durationMs: props.reactionSettings.durationMs,
  });
  const angle = reducedMotion
    ? 0
    : Math.sin(progress * Math.PI * 3) *
      pose *
      props.reactionSettings.strength *
      12;

  return (
    <g
      data-reaction={pose > 0 ? "active" : "idle"}
      strokeLinejoin="round"
      strokeWidth=".85"
      stroke="#56352a"
    >
      <path fill="#713531" d="M-28 -14V-6A28 12 0 0 0 28 -6V-14" />
      <path fill="#a13827" d="M-40 -63L-30 -12A30 12 0 0 0 30 -12L40 -63Z" />
      <path
        fill="#d55436"
        stroke="none"
        d="M-39 -62L-29 -12Q-27 -7 -16 -4L-21 -52Z"
      />
      <path fill="#bd4329" stroke="none" d="M-21 -52L-16 -4Q-8 -1 1 -1V-48Z" />
      <path
        fill="#7b2622"
        stroke="none"
        d="M20 -52L16 -3Q27 -6 30 -12L39 -62Z"
      />
      <path
        d="M-33 -24A33 14 0 0 0 33 -24M-32 -20A32 14 0 0 0 32 -20"
        fill="none"
        stroke="#e4a450"
      />
      <path fill="#c65032" d="M-42 -66V-56A42 17 0 0 0 42 -56V-66" />
      <ellipse cy="-66" rx="42" ry="17" fill="#e48b4d" />
      <ellipse cy="-66" rx="35" ry="13" fill="#432b25" />
      <path
        fill="#906046"
        d="M-7 -62L-4 -93L-27 -128L0 -103L9 -147L6 -104L32 -123L6 -93L6 -62Q0 -58 -7 -62"
      />
      {[
        [0, -168],
        [-25, -151],
        [24, -149],
        [-43, -127],
        [42, -122],
        [0, -132],
        [-22, -113],
        [17, -109],
      ].map(([x, y], j) => (
        <g key={j} transform={`translate(${x} ${y})`}>
          {Array.from({ length: 7 }, (_, i) => (
            <g
              key={i}
              transform={`rotate(${i * 51 + j * 21})`}
              stroke="#253931"
              strokeWidth=".7"
            >
              <path
                d="M0 0Q-17 -14 1 -30Q18 -12 0 0"
                fill={["#486e49", "#38604a", "#68874e", "#305440"][(i + j) % 4]}
              />
              <path d="M0 0L1 -30" stroke="#9cab65" opacity=".55" />
            </g>
          ))}
          {[
            [0, 0],
            [12, 11],
          ]
            .slice(0, j % 3 ? 1 : 2)
            .map(([a, b]) => (
              <g key={a} transform={`translate(${a} ${b})`}>
                <circle r="8.5" fill="#f18a24" stroke="#9b4c23" />
                <path
                  d="M-7 2A7 7 0 0 1 5 -5Q5 4 -7 2"
                  fill="#ffc349"
                  stroke="none"
                />
                <path d="M-3 -8L1 -6L4 -9" stroke="#51602d" fill="none" />
              </g>
            ))}
        </g>
      ))}
      {[
        [-40, -117, 10],
        [38, -116, -13],
      ].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <g
            className="motion-reduce:transform-none"
            transform={`rotate(${angle})`}
          >
            <path d="M-7 16L0 0L7 16" fill="none" stroke="#ebaf50" />
            <path d="M-10 16H10V49H-10Z" fill="#df3626" stroke="#98241f" />
            <path d="M-10 16Q0 30 10 16" fill="#f85238" stroke="#ffa85a" />
            <path
              d="M0 26L6 32L0 38L-6 32Z"
              fill={pose > 0 ? "#fff4c1" : "#ffd074"}
              stroke="none"
            />
          </g>
        </g>
      ))}
    </g>
  );
}
