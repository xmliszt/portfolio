import { MANAGED_PUBLISH_PLATFORMS } from "./managed-publish/platforms";

export const NATIVE_AUTO_PUBLISH_PLATFORM_IDS = [
  "x",
  "threads",
  "bluesky",
] as const;

export type NativeAutoPublishPlatformId =
  (typeof NATIVE_AUTO_PUBLISH_PLATFORM_IDS)[number];

export const AUTO_PUBLISH_PLATFORM_IDS = [
  ...NATIVE_AUTO_PUBLISH_PLATFORM_IDS,
  ...MANAGED_PUBLISH_PLATFORMS,
] as const;

export type AutoPublishPlatformId = (typeof AUTO_PUBLISH_PLATFORM_IDS)[number];
