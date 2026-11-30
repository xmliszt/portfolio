"use client";

import { FOCUS_RING_CLASS } from "@/app/paws/_ui/focus-ring-class";
import { cn } from "@/lib/utils";

type PawsErrorProps = {
  reset: () => void;
};

export default function PawsError(props: PawsErrorProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-y-4 px-6 text-center">
      <h1 className="font-[family-name:var(--pw-font-display)] text-2xl">
        Paws couldn’t open this page
      </h1>
      <button
        type="button"
        onClick={props.reset}
        className={cn(FOCUS_RING_CLASS, "underline underline-offset-4")}
      >
        Try again
      </button>
    </main>
  );
}
