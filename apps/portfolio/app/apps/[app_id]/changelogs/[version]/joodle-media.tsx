"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";

import { ChangelogHeaderCarousel } from "@/app/apps/[app_id]/changelogs/[version]/changelog-header-carousel";
import type { ChangelogHeaderImage } from "@/app/apps/changelog-header-images";

type JoodleMediaProps = {
  images: (ChangelogHeaderImage & { poster?: string })[];
  title: string;
  inline?: boolean;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(change: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function JoodleMedia(props: JoodleMediaProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true
  );

  if (props.images.length > 1 && !reducedMotion) {
    return (
      <div className="rounded-[26px] bg-[var(--joodle)]/10 px-4 pt-4 pb-[26px] [&_:is(img,video)]:mx-auto [&_:is(img,video)]:h-[clamp(18rem,94vw,28rem)] [&_:is(img,video)]:w-auto [&_:is(img,video)]:rounded-2xl [&_:is(img,video)]:object-contain [&_button>div]:bg-[var(--joodle)]">
        <ChangelogHeaderCarousel images={props.images} alt={props.title} />
      </div>
    );
  }

  const image = props.images.at(0);
  if (props.inline && image?.src.endsWith(".mp4")) {
    return (
      <InlineVideo
        src={image.src}
        alt={image.alt ?? props.title}
        reducedMotion={reducedMotion}
      />
    );
  }

  return <ManualMedia {...props} />;
}

function InlineVideo(props: {
  src: string;
  alt: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  function play() {
    ref.current?.play().catch(() => {});
  }

  useEffect(() => {
    if (props.reducedMotion) ref.current?.pause();
    else play();
  }, [props.reducedMotion]);

  return (
    <button
      type="button"
      onClick={() => (ref.current?.paused ? play() : ref.current?.pause())}
      className="focus-visible:outline-foreground flex w-full justify-center rounded-[26px] bg-[var(--joodle)]/10 p-4 focus-visible:outline-2"
    >
      <video
        ref={ref}
        // Safari shows no frame of a paused video unless it starts at a set time.
        src={`${props.src}#t=0.001`}
        aria-label={props.alt}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-[clamp(18rem,94vw,28rem)] w-auto max-w-full rounded-2xl object-contain"
      />
    </button>
  );
}

function ManualMedia(props: JoodleMediaProps) {
  const [viewport, carousel] = useEmblaCarousel({
    loop: props.images.length > 1,
    breakpoints: { [reducedMotionQuery]: { duration: 0 } },
  });
  const [selected, setSelected] = useState(0);
  const [playGif, setPlayGif] = useState(false);

  useEffect(() => {
    if (!carousel) return;
    function onSelect() {
      if (!carousel) return;
      setSelected(carousel.selectedScrollSnap());
      carousel.slideNodes().forEach((slide, index) => {
        if (index !== carousel.selectedScrollSnap())
          slide.querySelector("video")?.pause();
      });
    }
    carousel.on("select", onSelect);
    return () => {
      carousel.off("select", onSelect);
    };
  }, [carousel]);

  return (
    <div className="rounded-[26px] bg-[var(--joodle)]/10 pt-4 [&>div:only-child]:pb-4">
      <div ref={viewport} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {props.images.map(({ src, alt, poster, size }, index) => (
            <div
              key={src}
              inert={selected !== index}
              className={`flex min-w-0 flex-[0_0_100%] items-center justify-center px-4 ${size && size.width > size.height ? "h-auto" : "h-[clamp(18rem,94vw,28rem)]"}`}
            >
              {/\.(mp4|webm|mov|m4v)($|\?)/i.test(src) ? (
                <video
                  src={src}
                  poster={poster}
                  aria-label={alt ?? props.title}
                  width={size?.width}
                  height={size?.height}
                  controls
                  preload={poster ? "none" : "metadata"}
                  muted
                  playsInline
                  className="focus-visible:outline-foreground h-full w-auto max-w-full rounded-2xl object-contain focus-visible:outline-2 focus-visible:-outline-offset-4"
                />
              ) : (
                <>
                  <Image
                    src={src}
                    alt={alt ?? props.title}
                    width={size?.width ?? 540}
                    height={size?.height ?? 960}
                    unoptimized
                    className={`h-full w-auto max-w-full rounded-2xl object-contain ${src.endsWith(".gif") && !playGif ? "motion-reduce:hidden" : ""}`}
                  />
                  {src.endsWith(".gif") && !playGif && (
                    <button
                      type="button"
                      className="min-h-11 underline motion-safe:hidden"
                      onClick={() => setPlayGif(true)}
                    >
                      Play GIF
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      {props.images.length > 1 && (
        <div className="flex justify-center">
          {props.images.map(({ src, alt }, index) => (
            <button
              key={src}
              type="button"
              aria-label={alt ?? `${props.title} ${index + 1}`}
              aria-current={index === selected}
              onClick={() => carousel?.scrollTo(index)}
              className="group focus-visible:outline-foreground grid size-11 place-items-center rounded-full focus-visible:outline-2"
            >
              <span className="bg-foreground/50 group-hover:bg-foreground h-2 w-2 rounded-full group-aria-current:w-6 group-aria-current:bg-[var(--joodle)]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
