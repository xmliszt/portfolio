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

// Header images for changelog versions, organized by app ID. Keys must match the
// changelog filename's version verbatim — `major.minor` for Joodle 2.12 onward, and
// the original `major.minor.build` for releases that predate it.
const CHANGELOG_HEADER_IMAGES: Record<
  string,
  Record<string, (string | ChangelogHeaderImage)[]>
> = {
  joodle: {
    "2.14": [
      {
        src: "/apps/joodle/changelogs/2.14/sticker-pack.webp",
        alt: "Six colorful doodle stickers in a clear Sticker Pack beside a red animation lever",
        size: { width: 1338, height: 2754 },
        devices: {
          id: "sticker-pack",
          iphone: {
            src: "/apps/joodle/changelogs/2.14/sticker-pack.webp",
            size: { width: 1338, height: 2754 },
          },
          ipad: {
            src: "/apps/joodle/changelogs/2.14/sticker-pack-ipad.webp",
            size: { width: 2588, height: 1868 },
          },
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
