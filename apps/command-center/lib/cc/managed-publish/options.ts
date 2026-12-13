export const TIKTOK_PRIVACY_LEVELS = [
  "PUBLIC_TO_EVERYONE",
  "FOLLOWER_OF_CREATOR",
  "MUTUAL_FOLLOW_FRIENDS",
  "SELF_ONLY",
] as const;

export type TikTokPrivacy = (typeof TIKTOK_PRIVACY_LEVELS)[number];

export const YOUTUBE_VISIBILITIES = ["public", "unlisted", "private"] as const;
export const INSTAGRAM_MEDIA_TYPES = ["feed", "reels", "story"] as const;

export type ManagedPublishOptions = {
  accountId: string;
} & (
  | { kind: "linkedin" }
  | { kind: "instagram"; mediaType: (typeof INSTAGRAM_MEDIA_TYPES)[number] }
  | {
      kind: "tiktok";
      privacy: TikTokPrivacy;
      confirmed: true;
      allowComments: boolean;
      allowDuet: boolean;
      allowStitch: boolean;
      ownBrand: boolean;
      paidPartnership: boolean;
      videoDurationS?: number;
    }
  | {
      kind: "youtube";
      visibility: (typeof YOUTUBE_VISIBILITIES)[number];
      madeForKids: boolean;
    }
);
