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
  screenshots: { url: string; alt: string; aspectRatio: number }[];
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
  ogImages?: { url: string; alt: string }[];
  ogImagesTwitter?: { url: string; alt: string }[];
  productHuntEmbed?: string;
};

const joodleShareImages = [
  {
    url: "https://joodle.liyuxuan.dev/socials/joodle-og-2.16.png",
    alt: "Joodle: colorful doodles and photo doodles around the app icon",
  },
];

const joodleGalleries = [
  {
    device: "iPhone",
    folder: "iphone",
    aspectRatio: 110 / 239,
    screenshots: [
      {
        file: "01-journal",
        alt: "A calendar of daily doodles with a cat entry open",
      },
      {
        file: "02-photos",
        alt: "An orange dog doodle drawn over a cloud in a photo, with a paper strip below the canvas",
      },
      {
        file: "03-moods",
        alt: "A calendar in mood colors above a film strip set to Good",
      },
      {
        file: "04-stickers",
        alt: "A Messages conversation with doodles sent as stickers",
      },
      { file: "05-drawing", alt: "An orange cat doodle on the drawing canvas" },
      {
        file: "06-auto-trace",
        alt: "An orange outline traced around a piece of fruit in a faint photo, with a paper strip below the canvas",
      },
      {
        file: "07-sticker-pack",
        alt: "A sticker pack with a flower doodle shown as an outlined sticker",
      },
      {
        file: "08-reminders",
        alt: "A bicycle doodle for 25 December with a countdown and an alarm button",
      },
      {
        file: "09-widgets",
        alt: "Doodle widgets on the Home Screen, Lock Screen, and StandBy",
      },
      {
        file: "10-share",
        alt: "The Share screen with Day, Week, Month, and Year options and a preview of a bicycle doodle",
      },
    ],
  },
  {
    device: "iPad",
    folder: "ipad",
    aspectRatio: 4 / 3,
    screenshots: [
      {
        file: "01-journal",
        alt: "A calendar of daily doodles beside an open cat entry",
      },
      {
        file: "02-photos",
        alt: "An orange dog doodle drawn over a cloud in a photo, with a paper strip beside the canvas",
      },
      {
        file: "03-moods",
        alt: "A calendar in mood colors beside a cat entry and a film strip set to Good",
      },
      {
        file: "04-drawing",
        alt: "An orange cat doodle on the expanded drawing canvas",
      },
      {
        file: "05-auto-trace",
        alt: "An orange outline traced around a piece of fruit in a faint photo, with a paper strip beside the canvas",
      },
      {
        file: "06-sticker-pack",
        alt: "A sticker pack beside a flower doodle shown as an outlined sticker",
      },
      {
        file: "07-reminders",
        alt: "A calendar beside a bicycle doodle for 25 December with a countdown and an alarm button",
      },
      {
        file: "08-widgets",
        alt: "Doodle widgets on the Home Screen and Lock Screen",
      },
      {
        file: "09-rainbow",
        alt: "A colorful calendar beside an open purple flower entry",
      },
      {
        file: "10-share",
        alt: "The Share screen with Day, Week, Month, and Year options and a preview of a bicycle doodle",
      },
    ],
  },
  {
    device: "Duo",
    folder: "duo",
    aspectRatio: 1426 / 1003,
    screenshots: [
      {
        file: "01-journal",
        alt: "A calendar of daily doodles beside an open cat entry",
      },
      { file: "02-canvas", alt: "An orange cat doodle on the drawing canvas" },
      {
        file: "03-trace",
        alt: "An orange outline traced over a coffee cup in a photo, with a paper strip beside the canvas",
      },
      {
        file: "04-moods",
        alt: "A calendar in mood colors beside an open cat entry",
      },
      {
        file: "05-sticker-book",
        alt: "A sticker book open at two pages of doodle stickers",
      },
      {
        file: "06-glance",
        alt: "A calendar of daily doodles above an open cat entry",
        aspectRatio: 699 / 1017,
      },
    ],
  },
];

const apps: Record<string, AppData> = {
  joodle: {
    id: "joodle",
    name: "Joodle: Journaling With Doodle",
    subtitle: "Draw your day, track your mood",
    description:
      "Draw one small doodle a day, track your mood, and watch a year of memories take shape. Joodle is a private visual journal for the big days, ordinary moments, and little things you want to remember.",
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
      "Daily Visual Journal: Draw one small doodle each day to remember it, and add a short note if you like.",
      "Mood Tracking: Give today or any past day a mood, from Awful to Great, and your doodle takes on its color. Always optional, and free for everyone.",
      "Your Year in Moods: Switch your calendar to mood view, then share a day, week, month, or year as doodles colored by mood or as mood faces. Mood share cards are free.",
      "Doodle Stickers: Turn any doodle into a still or animated sticker with a bold outline or a shiny finish, and send it from the emoji keyboard or in iMessage.",
      "Doodles on Photos: Draw on a photo and keep both as one picture, or trace it and keep only your lines. Auto Trace with Joodle Pro can draw the outline for you.",
      "Year-at-a-Glance Memory Grid: Revisit your drawings in a year grid and bring it to life with color.",
      "Your Journal, Your Space: Your entries and photos are stored on your devices. Turn on iCloud sync to keep them available across your devices.",
      "Widgets Everywhere: With Joodle Pro, choose from Home Screen and Lock Screen widgets on iPhone and iPad, plus StandBy widgets on iPhone. Mood widgets show today, a week, a month, or a year.",
      "Countdowns & Reminders: Plan ahead for birthdays, anniversaries, and other days that matter.",
      "Share Thoughtfully: Share a selected day, week, month, or year from one Share button, or keep everything private.",
      "No Art Skills Required: Joodle isn’t about perfect drawings—simple stick figures become a deeply personal visual diary.",
      "Joodle Pro: Unlock Auto Trace, all widgets, the Rainbow and Neutral color themes, unlimited Joodles, stickers, and reminders, and watermark-free sharing. The free plan saves up to six stickers.",
    ],
    screenshotGalleries: joodleGalleries.map(
      ({ device, folder, aspectRatio, screenshots }) => ({
        device,
        screenshots: screenshots.map(({ file, alt, ...screenshot }) => ({
          url: `/apps/joodle/store/2.16/${folder}/${file}.webp`,
          alt: `${alt} on ${device}`,
          aspectRatio,
          ...screenshot,
        })),
      })
    ),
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
    ogImages: joodleShareImages,
    ogImagesTwitter: joodleShareImages,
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
