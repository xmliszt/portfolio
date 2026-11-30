"use client";

import { CcButton } from "@/app/cc/_ui/cc-button";

type ErrorPageProps = {
  reset: () => void;
};

export default function ErrorPage(props: ErrorPageProps) {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-y-3 p-3">
      <h1 className="text-sm font-bold">
        Command Center couldn’t load this page
      </h1>
      <CcButton onClick={props.reset}>Try again</CcButton>
    </main>
  );
}
