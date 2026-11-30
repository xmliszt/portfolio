"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

import type { SignInState } from "./sign-in";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      appearance: "interaction-only";
      "response-field": false;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ) => string | undefined;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileWidgetProps = {
  siteKey: string;
  onToken: (token: string) => void;
  resetAfter: SignInState;
};

export function TurnstileWidget(props: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const turnstile = window.turnstile;
    const container = containerRef.current;
    if (!isLoaded || turnstile === undefined || container === null) return;

    props.onToken("");
    setHasError(false);
    const widgetId = turnstile.render(container, {
      sitekey: props.siteKey,
      appearance: "interaction-only",
      "response-field": false,
      callback: props.onToken,
      "expired-callback": () => props.onToken(""),
      "error-callback": () => {
        props.onToken("");
        setHasError(true);
      },
    });
    return () => {
      if (widgetId !== undefined) turnstile.remove(widgetId);
    };
  }, [isLoaded, props.siteKey, props.onToken, props.resetAfter]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
      <div ref={containerRef} />
      {hasError && (
        <p role="alert" className="text-cc-warn">
          The security check failed. Reload the page to try again.
        </p>
      )}
    </>
  );
}
