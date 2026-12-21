import { getChangelogHeaderImages } from "@/app/apps/changelog-header-images";

export function getChangelogMedia(options: {
  version: string;
  requestUrl: string;
}) {
  const images = getChangelogHeaderImages({
    appId: "joodle",
    version: options.version,
  });

  function variant(source: { src: string; size?: { width: number; height: number } }) {
    return { url: new URL(source.src, options.requestUrl).href, ...source.size };
  }

  const deviceMedia = images?.flatMap((image) => {
    if (!image.devices) return [];
    const { id, iphone, ipad } = image.devices;
    return [{
      id,
      iphone: iphone && variant(iphone),
      ipad: ipad && variant(ipad),
    }];
  });

  return {
    headerImageURL:
      images?.map((image) => variant(image.devices?.iphone ?? image).url) ?? null,
    media: deviceMedia?.length ? deviceMedia : undefined,
  };
}
