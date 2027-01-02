import { useId } from "react";

import { HOOK_Y } from "@/lib/laundromat/decorations/get-lantern-centers";
import { mixHexColors } from "@/lib/laundromat/mix-hex-colors";
import type { ScreenPoint } from "@/lib/laundromat/project-iso-point";

type SilkLanternProps = {
  id: string;
  anchor: ScreenPoint;
  nightOpacity: number;
};

export function SilkLantern(props: SilkLanternProps) {
  const id = useId();

  return (
    <g stroke="#79352b" strokeWidth=".85" strokeLinejoin="round">
      <defs>
        <radialGradient id={id + "silk"} cx=".43" cy=".47" r=".58">
          <stop
            stopColor={mixHexColors({
              from: "#e95937",
              to: "#ffcf77",
              amount: props.nightOpacity,
            })}
          />
          <stop
            offset=".6"
            stopColor={mixHexColors({
              from: "#d43827",
              to: "#ff7235",
              amount: props.nightOpacity,
            })}
          />
          <stop offset="1" stopColor="#9b2024" />
        </radialGradient>
        <radialGradient id={id + "spill"}>
          <stop stopColor="#ff6b29" stopOpacity=".68" />
          <stop offset="1" stopColor="#ff4e15" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={`M0 ${HOOK_Y}L${props.anchor.x} ${props.anchor.y}v16Z`}
        stroke="#b78c56"
        fill="none"
        strokeWidth="1.1"
      />
      <circle cx={props.anchor.x} cy={props.anchor.y} r="3" fill="#dca755" />
      <g
        data-lm-lantern={props.id}
        style={{ transformOrigin: `0px ${HOOK_Y}px` }}
      >
        <path d={`M0 ${HOOK_Y}V-76`} stroke="#b78c56" strokeWidth="1.1" />
        <circle
          opacity={props.nightOpacity}
          r="111"
          stroke="none"
          fill={"url(#" + id + "spill)"}
        />
        <path d="M0 -79v36M0 40v25" stroke="#d69447" strokeWidth=".85" />
        <path fill="#ce3726" d="M-4 61Q0 54 4 61L7 78Q0 82 -7 78Z" />
        <path d="M-2 62L-3 79M2 62L3 79" stroke="#f8763f" />
        <circle cy="55" r="5" fill="#f6b747" />
        {[-44, 37].map((y) => (
          <g key={y} transform={"translate(0 " + y + ")"}>
            <path d="M-19 0V9Q0 19 19 9V0" fill="#bf7034" />
            <ellipse rx="19" ry="8" fill="#ffd279" />
            <path d="M-19 6Q0 16 19 6" fill="none" stroke="#ffd279" />
          </g>
        ))}
        <path
          fill={"url(#" + id + "silk)"}
          d="M-19 -40Q0 -35 19 -40C72 -31 72 31 19 40Q0 47 -19 40C-72 31 -72 -31 -19 -40Z"
        />
        {[-1, -0.65, -0.24, 0.24, 0.65, 1].map((i) => (
          <path
            key={i}
            d={`M${i * 18} ${-36 - i * i * 4}C${i * 56} -26 ${i * 56} 29 ${i * 18} ${44 - i * i * 4}`}
            fill="none"
            stroke={mixHexColors({
              from: "#972328",
              to: "#c34827",
              amount: props.nightOpacity,
            })}
            opacity=".8"
          />
        ))}
        <path
          d="M-32 -36Q0 -21 32 -36M-32 35Q0 53 32 35"
          stroke="#ffc467"
          fill="none"
          strokeWidth="1.15"
        />
      </g>
    </g>
  );
}
