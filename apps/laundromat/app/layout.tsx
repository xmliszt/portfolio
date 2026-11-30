import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";

import { LAUNDROMAT_ORIGIN } from "@/lib/laundromat/hosts";
import { en } from "@/lib/laundromat/i18n/copy/en";
import { getLaundromatLocaleMetadata } from "@/lib/laundromat/i18n/get-laundromat-locale-metadata";
import { DEFAULT_LAUNDROMAT_LOCALE } from "@/lib/laundromat/i18n/laundromat-locales";
import { sceneConfig } from "@/lib/laundromat/scene-config";

import "./globals.css";

export const metadata: Metadata = {
  ...getLaundromatLocaleMetadata(DEFAULT_LAUNDROMAT_LOCALE),
  metadataBase: new URL(LAUNDROMAT_ORIGIN),
  title: { default: en.site.title, template: `%s · ${en.site.name}` },
  applicationName: en.site.name,
  appleWebApp: { title: en.site.name },
  manifest: "/laundromat/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/laundromat/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/laundromat/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/laundromat/icon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/laundromat/apple-touch-icon.png",
  },
  authors: [{ name: "Li Yuxuan", url: "https://liyuxuan.dev/about" }],
  creator: "Li Yuxuan",
  publisher: "Li Yuxuan",
  category: "productivity",
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

export const viewport: Viewport = {
  themeColor: sceneConfig.tokens.bg,
  colorScheme: "dark",
};

type RootLayoutProps = { children: React.ReactNode };

export default function RootLayout(props: RootLayoutProps) {
  return (
    <html lang={DEFAULT_LAUNDROMAT_LOCALE}>
      <body>
        {props.children}
        <Analytics />
      </body>
    </html>
  );
}
