import { isJsonObject } from "@/lib/cc/is-json-object";

import {
  INSTAGRAM_MEDIA_TYPES,
  type ManagedPublishOptions,
  TIKTOK_PRIVACY_LEVELS,
  YOUTUBE_VISIBILITIES,
} from "./options";
import type { ManagedPublishPlatform } from "./platforms";

export function readManagedPublishOptions(input: {
  platform: ManagedPublishPlatform;
  value: unknown;
}): ManagedPublishOptions | undefined {
  const value = input.value;
  if (
    !isJsonObject(value) ||
    typeof value.accountId !== "string" ||
    value.accountId.trim() === "" ||
    value.kind !== input.platform
  ) {
    return undefined;
  }
  const accountId = value.accountId;
  switch (input.platform) {
    case "instagram": {
      const mediaType = INSTAGRAM_MEDIA_TYPES.find(
        (item) => item === value.mediaType
      );
      return mediaType === undefined
        ? undefined
        : { kind: "instagram", accountId, mediaType };
    }
    case "linkedin":
      return { kind: "linkedin", accountId };
    case "youtube": {
      const visibility = YOUTUBE_VISIBILITIES.find(
        (item) => item === value.visibility
      );
      return visibility === undefined || typeof value.madeForKids !== "boolean"
        ? undefined
        : {
            kind: "youtube",
            accountId,
            visibility,
            madeForKids: value.madeForKids,
          };
    }
    case "tiktok": {
      const privacy = TIKTOK_PRIVACY_LEVELS.find(
        (item) => item === value.privacy
      );
      if (
        privacy === undefined ||
        value.confirmed !== true ||
        typeof value.allowComments !== "boolean" ||
        typeof value.allowDuet !== "boolean" ||
        typeof value.allowStitch !== "boolean" ||
        typeof value.ownBrand !== "boolean" ||
        typeof value.paidPartnership !== "boolean" ||
        (value.paidPartnership &&
          privacy !== "PUBLIC_TO_EVERYONE" &&
          privacy !== "MUTUAL_FOLLOW_FRIENDS")
      ) {
        return undefined;
      }
      return {
        kind: "tiktok",
        accountId,
        privacy,
        confirmed: true,
        allowComments: value.allowComments,
        allowDuet: value.allowDuet,
        allowStitch: value.allowStitch,
        ownBrand: value.ownBrand,
        paidPartnership: value.paidPartnership,
        videoDurationS:
          typeof value.videoDurationS === "number" &&
          Number.isFinite(value.videoDurationS) &&
          value.videoDurationS > 0
            ? value.videoDurationS
            : undefined,
      };
    }
  }
}
