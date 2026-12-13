import {
  MANAGED_PUBLISH_PLATFORMS,
  type ManagedPublishPlatform,
} from "./platforms";

export function isManagedPublishPlatform(
  platform: string
): platform is ManagedPublishPlatform {
  return MANAGED_PUBLISH_PLATFORMS.some((candidate) => candidate === platform);
}
