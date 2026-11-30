"use client";

import ErrorPage from "./error";

import "./globals.css";

type GlobalErrorProps = { reset: () => void };

export default function GlobalError(props: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <ErrorPage reset={props.reset} />
      </body>
    </html>
  );
}
