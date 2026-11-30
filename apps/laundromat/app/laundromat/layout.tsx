import { Gowun_Batang, IBM_Plex_Mono } from "next/font/google";

import { getCursorCss } from "@/lib/laundromat/get-cursor-css";
import { LAUNDROMAT_ORIGIN } from "@/lib/laundromat/hosts";
import { sceneConfig } from "@/lib/laundromat/scene-config";
import { getDaylitTokenCss } from "@/lib/laundromat/get-daylit-token-css";
import { toCssVariables } from "@/lib/laundromat/to-css-variables";
import { cn } from "@/lib/utils";

import { LaundromatCursor } from "./laundromat-cursor";

const fontDisplay = Gowun_Batang({
  subsets: ["latin"],
  weight: "400",
  variable: "--lm-font-display",
});

const fontMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--lm-font-mono",
});

type LaundromatLayoutProps = {
  children: React.ReactNode;
};

export default function LaundromatLayout(props: LaundromatLayoutProps) {
  return (
    <div
      data-laundromat-root
      className={cn(
        "fixed inset-0 z-[100] overflow-hidden antialiased",
        "bg-[var(--lm-bg)] font-[family-name:var(--lm-font-mono)] text-[var(--lm-ink)]",
        "selection:bg-[var(--lm-ink-hi)] selection:text-[var(--lm-bg)]",
        fontDisplay.variable,
        fontMono.variable
      )}
    >
      <meta
        property="og:logo"
        content={`${LAUNDROMAT_ORIGIN}/laundromat/icon-192.png`}
      />
      <style>{`[data-laundromat-root] { ${toCssVariables(sceneConfig.tokens)} }\n[data-lm-camera-out] [data-lm-control] { visibility: hidden !important; }\n${getDaylitTokenCss(sceneConfig)}\n${getCursorCss(sceneConfig.tokens)}`}</style>
      {props.children}
      <LaundromatCursor />
    </div>
  );
}
