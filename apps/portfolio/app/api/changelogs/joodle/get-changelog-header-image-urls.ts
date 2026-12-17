import { getChangelogHeaderImages } from "@/app/apps/changelog-header-images";

export function getChangelogHeaderImageUrls(options: {
  version: string;
  requestUrl: string;
}) {
  const images = getChangelogHeaderImages({
    appId: "joodle",
    version: options.version,
  });

  return (
    images?.map(({ src }) => new URL(src, options.requestUrl).href) ?? null
  );
}
