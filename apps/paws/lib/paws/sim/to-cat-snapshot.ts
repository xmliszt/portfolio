import type { CatActivity, CatSnapshot } from "@/lib/paws/wire-types";

import type { SimCat, SimLeg, SimState } from "./sim-types";
import { toLegSnapshot } from "./to-leg-snapshot";
import { wrapAngle } from "./wrap-angle";

const toActivity = (state: SimState): CatActivity => {
  switch (state) {
    case "offstage":
    case "flee":
      return "leave";
    case "zoom":
      return "approach";
    case "box":
      return "sit";
    case "enter":
    case "approach":
    case "pause":
    case "settle":
    case "sit":
    case "sleep":
    case "sniff":
    case "paw":
    case "greet":
    case "chase":
    case "chased":
    case "bat":
    case "leave":
      return state;
    default: {
      const unknown: never = state;
      return unknown;
    }
  }
};

/** Return what every screen needs to draw `cat` now. */
export function toCatSnapshot(cat: SimCat): CatSnapshot {
  function frontPaw(leg: SimLeg) {
    const snapshot = toLegSnapshot(leg);
    if (cat.state !== "paw" && cat.state !== "bat") return snapshot;
    const { reach } = leg;
    const resting =
      reach === undefined
        ? 1
        : reach.phase === "extend"
          ? 1 - Math.min(1, reach.t / reach.durationSeconds)
          : 0;
    snapshot.h += cat.pose.frontH * resting;
    return snapshot;
  }

  return {
    userId: cat.userId,
    x: cat.x,
    y: cat.y,
    heading: wrapAngle(cat.heading),
    speed: cat.speed,
    bend: cat.bend,
    pose: { ...cat.weights },
    yaw: cat.yaw,
    sniff: cat.sniff,
    legs: [
      frontPaw(cat.legs[0]),
      frontPaw(cat.legs[1]),
      toLegSnapshot(cat.legs[2]),
      toLegSnapshot(cat.legs[3]),
    ],
    activity: toActivity(cat.state),
  };
}
