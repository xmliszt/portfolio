import "server-only";

type ChangelogImageSource = {
  src: string;
  size?: { width: number; height: number };
};

export type ChangelogHeaderImage = ChangelogImageSource & {
  alt?: string;
  devices?: {
    id: string;
    iphone?: ChangelogImageSource;
    ipad?: ChangelogImageSource;
  };
};

const stickerScreens = {
  src: "https://joodle.liyuxuan.dev/changelogs/2.14.webp",
  size: { width: 1600, height: 1000 },
};

const moodTrackingOnIphone = {
  src: "https://joodle.liyuxuan.dev/changelogs/2.15_mood-tracking_iphone.mp4",
  size: { width: 1080, height: 2348 },
};

const moodViewOnIphone = {
  src: "https://joodle.liyuxuan.dev/changelogs/2.15_mood-view_iphone.mp4",
  size: { width: 1080, height: 2348 },
};

const photoStripOnIphone = {
  src: "https://joodle.liyuxuan.dev/changelogs/2.16_photo-strip_iphone.mp4",
  size: { width: 1080, height: 2348 },
};

const photoCalendarOnIphone = {
  src: "https://joodle.liyuxuan.dev/changelogs/2.16_photo-calendar_iphone.mp4",
  size: { width: 1080, height: 2348 },
};

// Header images for changelog versions, organized by app ID. Keys must match the
// changelog filename's version verbatim — `major.minor` for Joodle 2.12 onward, and
// the original `major.minor.build` for releases that predate it.
const CHANGELOG_HEADER_IMAGES: Record<
  string,
  Record<string, (string | ChangelogHeaderImage)[]>
> = {
  joodle: {
    "2.16": [
      {
        ...photoStripOnIphone,
        alt: "Pulling a paper strip down below the canvas while the photo falls into place behind the lines, in full color",
        devices: {
          id: "photo-strip",
          iphone: photoStripOnIphone,
          ipad: {
            src: "https://joodle.liyuxuan.dev/changelogs/2.16_photo-strip_ipad.mp4",
            size: { width: 1640, height: 1130 },
          },
        },
      },
      {
        ...photoCalendarOnIphone,
        alt: "A calendar with photo doodles, then the same pictures in a widget on the Home Screen",
        devices: {
          id: "photo-calendar",
          iphone: photoCalendarOnIphone,
          ipad: {
            src: "https://joodle.liyuxuan.dev/changelogs/2.16_photo-calendar_ipad.mp4",
            size: { width: 1640, height: 1130 },
          },
        },
      },
    ],
    "2.15": [
      {
        ...moodTrackingOnIphone,
        alt: "Winding a film strip to Great while the day's doodle changes color above it",
        devices: {
          id: "mood-tracking",
          iphone: moodTrackingOnIphone,
          ipad: {
            src: "https://joodle.liyuxuan.dev/changelogs/2.15_mood-tracking_ipad.mp4",
            size: { width: 1640, height: 1130 },
          },
        },
      },
      {
        ...moodViewOnIphone,
        alt: "The calendar's doodles changing to mood colors with a tap on the glass mushroom, and back with a tap on the smiley",
        devices: {
          id: "mood-view",
          iphone: moodViewOnIphone,
          ipad: {
            src: "https://joodle.liyuxuan.dev/changelogs/2.15_mood-view_ipad.mp4",
            size: { width: 1640, height: 1130 },
          },
        },
      },
    ],
    "2.14": [
      {
        ...stickerScreens,
        alt: "Sticker Pack, Sticker Book, and a whale sticker in an iMessage conversation with Mia",
        devices: {
          id: "sticker-pack",
          iphone: stickerScreens,
          ipad: stickerScreens,
        },
      },
    ],
    "2.13": [
      {
        src: "/apps/joodle/changelogs/2.13/01-landscape.webp",
        alt: "Joodle in landscape on iPad with the calendar beside an open cat doodle",
        size: { width: 648, height: 1152 },
      },
      {
        src: "/apps/joodle/changelogs/2.13/02-portrait.webp",
        alt: "Joodle in portrait on iPad with the calendar above an open cat doodle",
        size: { width: 648, height: 1152 },
      },
      {
        src: "/apps/joodle/changelogs/2.13/03-expanded-canvas.webp",
        alt: "Joodle’s expanded drawing canvas on iPad",
        size: { width: 648, height: 1152 },
      },
    ],
    "2.12": ["https://joodle.liyuxuan.dev/changelogs/2.12.mp4"],
    "2.11": ["https://joodle.liyuxuan.dev/changelogs/2.11.mp4"],
    "2.9.226": ["https://joodle.liyuxuan.dev/changelogs/2.9.mp4"],
    "2.8.214": ["https://joodle.liyuxuan.dev/changelogs/2.8.mp4"],
    "2.7.191": [
      "https://joodle.liyuxuan.dev/changelogs/2.7.mp4",
      "https://joodle.liyuxuan.dev/changelogs/2.7_2.png",
    ],
    "2.5.184": [
      "https://joodle.liyuxuan.dev/changelogs/2.5.mp4",
      "https://joodle.liyuxuan.dev/changelogs/2.5_2.png",
    ],
    "2.4.182": ["https://joodle.liyuxuan.dev/changelogs/2.4.mp4"],
    "2.3.178": ["https://joodle.liyuxuan.dev/changelogs/2.3.gif"],
    "2.0.163": [
      "https://joodle.liyuxuan.dev/changelogs/2.0_1.mp4",
      "https://joodle.liyuxuan.dev/changelogs/2.0_2.mp4",
    ],
    "1.18.145": [
      "https://joodle.liyuxuan.dev/changelogs/1.18_1.png",
      "https://joodle.liyuxuan.dev/changelogs/1.18_2.png",
      "https://joodle.liyuxuan.dev/changelogs/1.18_3.gif",
    ],
    "1.17.141": ["https://joodle.liyuxuan.dev/changelogs/1.17.png"],
    "1.16.116": ["https://joodle.liyuxuan.dev/changelogs/1.16.gif"],
    "1.15.114": ["https://joodle.liyuxuan.dev/changelogs/1.15.gif"],
    "1.14.111": ["https://joodle.liyuxuan.dev/changelogs/1.14.png"],
    // App store version 1.12 release
    "1.12.102": ["https://joodle.liyuxuan.dev/changelogs/1.12.gif"],
    // App store version 1.11 release
    "1.11.99": ["https://joodle.liyuxuan.dev/changelogs/1.11.png"],
    // App store version 1.10 release
    "1.10.98": ["https://joodle.liyuxuan.dev/changelogs/1.10.png"],
    // App store version 1.8 release
    "1.8.91": ["https://joodle.liyuxuan.dev/changelogs/1.8.91.png"],
    // App store version 1.7 release
    "1.7.89": ["https://joodle.liyuxuan.dev/changelogs/1.7.89.gif"],
    // App store version 1.5 release
    "1.5.83": ["https://joodle.liyuxuan.dev/changelogs/1.5.83.gif"],
    // App store version 1.4 release
    "1.4.79": ["https://joodle.liyuxuan.dev/changelogs/1.4.79.gif"],
    // App store version 1.3 release
    "1.3.78": ["https://joodle.liyuxuan.dev/changelogs/1.3.78.gif"],
    // App store version 1.1 release
    "1.1.73": ["https://joodle.liyuxuan.dev/changelogs/1.1.73.gif"],
    // TestFlight last release
    "1.1.68": ["https://joodle.liyuxuan.dev/changelogs/1.1.68.gif"],
    "1.0.58": ["https://joodle.liyuxuan.dev/changelogs/1.0.58.png"],
    "1.0.54": ["https://joodle.liyuxuan.dev/changelogs/1.0.54.png"],
  },
};

export function getChangelogHeaderImages(options: {
  appId: string;
  version: string;
}) {
  return CHANGELOG_HEADER_IMAGES[options.appId]?.[options.version]?.map(
    (image) => (typeof image === "string" ? { src: image } : image)
  );
}
