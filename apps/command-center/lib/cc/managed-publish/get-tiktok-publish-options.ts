import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

import { TIKTOK_PRIVACY_LEVELS } from "./options";
import { requestUniPost } from "./request-unipost";

export async function getTikTokPublishOptions(options: {
  accountId: string;
  mediaType: "video" | "photo";
}) {
  const response = await requestUniPost({
    path: `/accounts/${encodeURIComponent(options.accountId)}/tiktok/creator-info`,
  });
  if (response.kind === "error") return response;
  const data = response.data;
  if (!isJsonObject(data) || !Array.isArray(data.privacy_level_options)) {
    return {
      kind: "error",
      message:
        "UniPost could not read the TikTok account’s publishing options.",
    } as const;
  }
  const privacyRows = data.privacy_level_options;
  const privacy = TIKTOK_PRIVACY_LEVELS.filter((value) =>
    privacyRows.includes(value)
  );
  if (privacy.length === 0) {
    return {
      kind: "error",
      message: "TikTok returned no privacy options for this account.",
    } as const;
  }
  return {
    kind: "ok",
    privacy,
    creatorUsername:
      typeof data.creator_username === "string"
        ? data.creator_username
        : undefined,
    creatorNickname:
      typeof data.creator_nickname === "string"
        ? data.creator_nickname
        : undefined,
    maxVideoDurationS:
      typeof data.max_video_post_duration_sec === "number" &&
      data.max_video_post_duration_sec > 0
        ? data.max_video_post_duration_sec
        : undefined,
    mediaType: options.mediaType,
    canComment: data.comment_disabled === false,
    canDuet: options.mediaType === "video" && data.duet_disabled === false,
    canStitch: options.mediaType === "video" && data.stitch_disabled === false,
  } as const;
}
