"use client";

import { useEffect, useRef } from "react";
import { LAUNDROMAT_ORIGIN } from "@portfolio/shared/origins";
import Link from "next/link";

import { FlyOutTooltip } from "@/components/ui/fly-out-tooltip";
import { cn } from "@/lib/utils";

import { LaundromatDoor } from "./laundromat-door";

type LaundromatAppLinkProps = {
  children: React.ReactNode;
};

/** Link to laundro.cafe that plays a washer running while hovered and shows a half-open door glowing with warm light. */
export function LaundromatAppLink(props: LaundromatAppLinkProps) {
  const audioRef = useRef<HTMLAudioElement>(undefined);

  useEffect(() => {
    const audio = new Audio(
      `${LAUNDROMAT_ORIGIN}/sounds/laundromat/washer-running.mp3`
    );
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = 0.4;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = undefined;
    };
  }, []);

  function handlePointerEnter(event: React.PointerEvent) {
    const audio = audioRef.current;
    if (event.pointerType === "touch" || !audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }

  function handlePointerLeave() {
    audioRef.current?.pause();
  }

  return (
    <FlyOutTooltip label="Laundro Cafe" content={<LaundromatDoor />}>
      <span
        className="group relative m-0 inline-block w-fit"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <Link
          href={LAUNDROMAT_ORIGIN}
          className={cn(
            "text-muted-foreground hover:text-foreground",
            "font-normal no-underline transition-colors [&>p]:m-0"
          )}
          target="_self"
        >
          {props.children}
        </Link>
        <span
          className={cn(
            "bg-foreground absolute bottom-0 left-0 rounded-full",
            "h-0 w-0 opacity-0 transition-[opacity_width] duration-300 group-hover:h-px group-hover:w-full group-hover:opacity-100"
          )}
        ></span>
      </span>
    </FlyOutTooltip>
  );
}
