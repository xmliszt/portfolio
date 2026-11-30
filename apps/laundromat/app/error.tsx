"use client";

type ErrorPageProps = { reset: () => void };

export default function ErrorPage(props: ErrorPageProps) {
  return (
    <main className="grid min-h-dvh place-content-center gap-y-4 text-center font-mono">
      <h1>Something went wrong at laundro.cafe.</h1>
      <button
        type="button"
        className="justify-self-center rounded-md border border-current px-4 py-2"
        onClick={props.reset}
      >
        Try again
      </button>
    </main>
  );
}
