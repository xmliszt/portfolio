import {
  NATIVE_AUTO_PUBLISH_PLATFORM_IDS,
  type NativeAutoPublishPlatformId,
} from "./auto-publish-platforms";

export function isNativeAutoPublishPlatform(
  platform: string
): platform is NativeAutoPublishPlatformId {
  return NATIVE_AUTO_PUBLISH_PLATFORM_IDS.some((id) => id === platform);
}
