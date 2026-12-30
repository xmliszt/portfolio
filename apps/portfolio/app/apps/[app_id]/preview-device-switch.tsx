"use client";

import { type Dispatch, useId, useSyncExternalStore } from "react";
import { motion } from "motion/react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

type PreviewDeviceSwitchProps = {
  devices: readonly string[];
  selectedIndex: number;
  onChange: Dispatch<number>;
};

export function PreviewDeviceSwitch(props: PreviewDeviceSwitchProps) {
  const groupName = useId();
  const shouldReduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => true
  );

  return (
    <fieldset className="bg-muted min-w-0 rounded-xl p-1">
      <legend className="sr-only">Preview device</legend>
      <div className="relative grid auto-cols-fr grid-flow-col">
        <motion.span
          aria-hidden="true"
          data-slot="preview-device-thumb"
          initial={false}
          animate={{ x: `${props.selectedIndex * 100}%` }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 520, damping: 39, mass: 0.72 }
          }
          style={{ width: `${100 / props.devices.length}%` }}
          className="bg-background pointer-events-none absolute inset-y-0 left-0 rounded-lg shadow-sm ring-1 ring-black/5 dark:ring-white/10 forced-colors:border forced-colors:border-[Highlight]"
        />
        {props.devices.map((device, index) => {
          function selectDevice() {
            props.onChange(index);
          }

          return (
            <label
              key={device}
              className="relative cursor-pointer touch-manipulation"
            >
              <input
                type="radio"
                name={groupName}
                value={device}
                checked={props.selectedIndex === index}
                onChange={selectDevice}
                className="peer sr-only"
              />
              <span className="text-foreground/70 hover:text-foreground peer-checked:text-foreground peer-focus-visible:outline-ring flex min-h-11 min-w-20 items-center justify-center rounded-lg px-2 text-sm font-medium whitespace-nowrap peer-checked:font-semibold peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 sm:px-3 forced-colors:peer-focus-visible:outline-[Highlight]">
                {device}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
