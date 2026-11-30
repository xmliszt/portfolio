"use client";

import "./globals.css";

type GlobalErrorProps = { reset: () => void };

export default function GlobalError(props: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <main className="bg-background text-foreground grid min-h-dvh place-content-center gap-y-4 text-center">
          <h1>{"I'm taking a nap…"}</h1>
          <button type="button" className="underline" onClick={props.reset}>
            Try again 再试试
          </button>
        </main>
      </body>
    </html>
  );
}
