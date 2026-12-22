import { LAUNDROMAT_ORIGIN, PAWS_ORIGIN } from "@portfolio/shared/origins";

import { ROOMKIT_APP } from "@/lib/apps/roomkit-app";

export type AppIcon = {
  light: string;
  dark: string;
  alt: string;
};

export type IconName =
  | "Storefront"
  | "TestFlight"
  | "ArrowSquareOut"
  | "ChatCircleDots"
  | "TwitterLogo"
  | "Envelope";

export type AppLink = {
  label: string;
  url: string;
  icon: IconName;
  description?: string;
  badge?: "reviewing" | "available";
  badgeLabel?: string;
};

type ScreenshotGallery = {
  device: string;
  aspectRatio: number;
  screenshots: { url: string; alt: string }[];
};

export type AppData = {
  id: string;
  name: string;
  subtitle?: string;
  description: string;
  icon: AppIcon;
  features: string[];
  links: {
    testFlight?: AppLink;
    appStore?: AppLink;
    feedback?: AppLink[];
    community?: AppLink[];
  };
  /**
   * The numeric "Apple ID" of the app (same number that appears in
   * `apps.apple.com/.../id{n}`). When set, the page fetches the live
   * App Preview + screenshots from App Store Connect at build/ISR time
   * and falls back to `screenshots` below only if the fetch fails.
   */
  appStoreConnectAppId?: string;
  /**
   * Fallback screenshots used when the App Store Connect fetch is
   * unavailable (no API key configured, network error, etc.).
   */
  screenshots?: string[];
  screenshotGalleries?: ScreenshotGallery[];
  appClipUrl?: string;
  keywords?: string[];
  ogImages?: string[];
  ogImagesTwitter?: string[];
  productHuntEmbed?: string;
};

const joodleScreenshots = [
  { file: "01-journal", alt: "A calendar of daily doodles with a cat entry open" },
  {
    file: "02-stickers-in-messages",
    alt: "A Messages conversation with doodles sent as stickers",
    version: "2.14",
    iPhoneOnly: true,
  },
  { file: "02-drawing", alt: "An orange cat doodle on the drawing canvas" },
  {
    file: "03-auto-trace",
    alt: "An orange outline traced around a piece of fruit in a photo",
  },
  {
    file: "06-sticker-pack",
    alt: "A sticker pack with a flower doodle shown as an outlined sticker",
    version: "2.14",
  },
  {
    file: "04-revisit",
    alt: "A bicycle doodle for 25 December with an anniversary countdown and an alarm button",
  },
  { file: "05-rainbow", alt: "A colorful calendar with a purple flower entry open" },
  {
    file: "06-year",
    alt: "The Share screen with Day, Week, Month, and Year options and a preview of the year grid",
  },
];

const apps: Record<string, AppData> = {
  joodle: {
    id: "joodle",
    name: "Joodle: Journaling With Doodle",
    subtitle: "Visual Daily Journal",
    description:
      "Draw one simple doodle each day and remember your life as a visual timeline—not pages of text. Joodle is a private visual daily journal for capturing moments, moods, and memories in seconds.",
    keywords: [
      // Core identity
      "visual journal",
      "visual daily journal",
      "daily journal",
      "journal app",
      "journaling app",
      "diary app",
      "personal diary",
      "private journal",

      // Memory & reflection
      "memory journal",
      "visual memory journal",
      "life journal",
      "reflection journal",
      "self reflection journal",
      "mindfulness journal",
      "quiet journal",

      // Visual + format
      "doodle journal",
      "doodle journaling app",
      "daily doodle",
      "drawing journal",
      "visual diary",
      "visual journaling",
      "year in pixels",
      "year grid journal",
      "visual timeline",
      "memory timeline",
      "trace from reference",
      "photo tracing journal",
      "drawing reference app",

      // Mood & emotion (kept but focused)
      "mood journal",
      "mood tracker",
      "emotion journal",
      "feeling journal",

      // iOS intent
      "ios journal app",
      "iphone journal app",
      "ipad journal app",
      "icloud journal",
      "apple widgets journal",
      "lock screen journal",
      "standby mode widgets",

      // Brand
      "joodle",
      "joodle app",
      "joodle journal",
      "joodle diary",
      "joodle pro",
      "visual journal app joodle",
    ],
    icon: {
      light: "https://joodle.liyuxuan.dev/socials/Joodle%20Icon%20Light.jpg",
      dark: "https://joodle.liyuxuan.dev/socials/Joodle%20Icon%20Dark.jpg",
      alt: "Joodle App Icon",
    },

    features: [
      "Daily Visual Journal: Draw one simple doodle each day to capture moods, moments, or feelings in seconds—no writing required.",
      "Trace from a Reference: Capture anything with your camera or import a photo from your library, then trace right on top of it on the canvas to bring real life into your doodles.",
      "Year-at-a-Glance Memory Grid: See your entire year as a visual timeline of daily doodles, with each day remembered at a glance.",
      "Visual Memory Timeline: Watch your daily doodles come together into a quiet, personal story over time.",
      "Private by Design with iCloud Sync: Your journal stays on your devices and syncs securely across iPhone, iPad, and Apple devices.",
      "Widgets Everywhere: Bring your visual journal to your Home Screen, Lock Screen, or StandBy mode for quick daily access.",
      "Anniversary & Important Dates Countdown: Track birthdays, anniversaries, and meaningful moments with gentle reminders.",
      "Share Thoughtfully: Export individual days or your entire year—share selectively or keep everything private.",
      "Personal Themes & Colors: Customize your visual journal to match your mood and personal style.",
      "Quick Access with Siri & Quick Actions: Long-press the app icon for the Today quick action, or use Siri Shortcuts and search to jump straight into the canvas.",
      "No Art Skills Required: Joodle isn’t about perfect drawings—simple stick figures become a deeply personal visual diary.",
      "Joodle Pro: Unlock unlimited Joodles and reminders, all widget types, premium color themes, and watermark-free sharing.",
    ],
    screenshotGalleries: [
      { device: "iPhone", aspectRatio: 110 / 239 },
      { device: "iPad", aspectRatio: 4 / 3 },
    ].map(({ device, aspectRatio }) => ({
      device,
      aspectRatio,
      screenshots: joodleScreenshots
        .filter(({ iPhoneOnly }) => !iPhoneOnly || device === "iPhone")
        .map(({ file, alt, version = "2.13" }) => ({
          url: `/apps/joodle/store/${version}/${device.toLowerCase()}/${file}.webp`,
          alt: `${alt} on ${device}`,
        })),
    })),
    links: {
      // testFlight: {
      //   label: "Experience Beta on TestFlight",
      //   url: "https://testflight.apple.com/join/gHHMG72B",
      //   icon: "TestFlight",
      //   badge: "available",
      //   badgeLabel: "Try Beta on TestFlight",
      //   description: "Join the TestFlight program",
      // },
      appStore: {
        label: "Download on App Store",
        url: "https://apps.apple.com/sg/app/joodle-journaling-with-doodle/id6756204776",
        icon: "Storefront",
        badge: "available",
        badgeLabel: "GET",
        description: "Now available on the App Store!",
      },
      feedback: [
        {
          label: "Customer Feedback Form",
          url: "https://tinyurl.com/joodle-feedback",
          icon: "ChatCircleDots",
          description: "Share your feedback and suggestions",
        },
      ],
      community: [
        {
          label: "X (Twitter)",
          url: "https://x.com/xmliszt",
          icon: "TwitterLogo",
          description: "Follow me for more updates",
        },
        {
          label: "Support Email",
          url: "mailto:joodle@liyuxuan.dev",
          icon: "Envelope",
          description: "Contact me for support and inquiries",
        },
      ],
    },
    ogImages: [
      "https://joodle.liyuxuan.dev/socials/Joodle%20OG%20-%20Linkedin.jpg",
      "https://joodle.liyuxuan.dev/socials/Joodle%20OG.jpg",
    ],
    ogImagesTwitter: [
      "https://joodle.liyuxuan.dev/socials/Joodle%20OG%20-%20Twitter.jpg",
    ],
    productHuntEmbed: `<a href="https://www.producthunt.com/products/joodle-journaling-with-doodle?embed=true&amp;utm_source=badge-top-post-badge&amp;utm_medium=badge&amp;utm_campaign=badge-joodle" target="_blank" rel="noopener noreferrer"><img alt="Joodle - Turn years of memories into personal doodles | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1058014&amp;theme=light&amp;period=daily&amp;t=1767600498155"></a>`,
  },
};

export type AppsListEntry = {
  id: string;
  name: string;
  subtitle?: string;
  icon: AppIcon;
  href: string;
};

const pawsEntry: AppsListEntry = {
  id: "paws",
  name: "Paws",
  subtitle: "Strangers' cats in one shared room",
  icon: {
    light: "/apps/paws-icon.svg",
    dark: "/apps/paws-icon.svg",
    alt: "Paws icon",
  },
  href: PAWS_ORIGIN,
};

const laundromatEntry: AppsListEntry = {
  id: "laundromat",
  name: "Laundro Cafe",
  subtitle: "A quiet laundromat in your browser",
  icon: {
    light: "/apps/laundro-cafe-icon.svg",
    dark: "/apps/laundro-cafe-icon.svg",
    alt: "Laundro Cafe icon",
  },
  href: LAUNDROMAT_ORIGIN,
};

const webApps: AppsListEntry[] = [
  {
    id: "taboo-ai",
    name: "Taboo AI",
    subtitle: "Learn English words by describing them to AI",
    icon: {
      light: "/apps/taboo-ai-icon.png",
      dark: "/apps/taboo-ai-icon.png",
      alt: "Taboo AI icon",
    },
    href: "https://taboo-ai.com",
  },
  {
    id: "moire",
    name: "Moiré",
    subtitle: "A personal system for cultivating taste",
    icon: {
      light: "/apps/moire-icon.svg",
      dark: "/apps/moire-icon.svg",
      alt: "Moiré icon",
    },
    href: "/moire",
  },
  {
    id: "lumon-industries",
    name: "Lumon Industries",
    subtitle: "Macro Data Refinement, from Severance",
    icon: {
      light: "/apps/lumon-icon.svg",
      dark: "/apps/lumon-icon.svg",
      alt: "Lumon Industries icon",
    },
    href: "https://lumon-industries.liyuxuan.dev/",
  },
  {
    id: "convo-ai",
    name: "Convo AI",
    subtitle: "Deprecated",
    icon: {
      light: "/apps/convo-ai-icon.png",
      dark: "/apps/convo-ai-icon.png",
      alt: "Convo AI icon",
    },
    href: "https://convo-ai.liyuxuan.dev/",
  },
];

export function getAppsListEntries(): AppsListEntry[] {
  const iosApps = Object.values(apps).map((app) => ({
    id: app.id,
    name: app.name,
    subtitle: app.subtitle,
    icon: app.icon,
    href: `/apps/${app.id}`,
  }));
  return [ROOMKIT_APP, pawsEntry, laundromatEntry, ...iosApps, ...webApps];
}

export function getAppById(id: string): AppData | undefined {
  return apps[id];
}

export function getAllAppIds(): string[] {
  return Object.keys(apps);
}
