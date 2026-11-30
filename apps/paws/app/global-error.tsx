"use client";

import PawsError from "./error";

import "./globals.css";

type GlobalErrorProps = { reset: () => void };

export default function GlobalError(props: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <PawsError reset={props.reset} />
      </body>
    </html>
  );
}
