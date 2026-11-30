import Link from "next/link";

import { FOCUS_RING_CLASS } from "@/app/paws/_ui/focus-ring-class";
import { cn } from "@/lib/utils";

export default function PawsNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-y-4 px-6 text-center">
      <h1 className="font-[family-name:var(--pw-font-display)] text-2xl">
        Page not found
      </h1>
      <Link
        href="/"
        className={cn(FOCUS_RING_CLASS, "underline underline-offset-4")}
      >
        Back to Paws
      </Link>
    </main>
  );
}
