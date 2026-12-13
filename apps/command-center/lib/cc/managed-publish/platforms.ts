export const MANAGED_PUBLISH_PLATFORMS = [
  "instagram",
  "linkedin",
  "tiktok",
  "youtube",
] as const;

export type ManagedPublishPlatform = (typeof MANAGED_PUBLISH_PLATFORMS)[number];
