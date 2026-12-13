import type { ManagedPublishPlatform } from "@/lib/cc/managed-publish/platforms";

export function readManagedPublishForm(options: {
  form: HTMLFormElement;
  platform: ManagedPublishPlatform;
}) {
  const fields = new FormData(options.form);
  const shared = { kind: options.platform, accountId: fields.get("accountId") };
  switch (options.platform) {
    case "instagram":
      return { ...shared, mediaType: fields.get("mediaType") };
    case "linkedin":
      return shared;
    case "youtube": {
      const audience = fields.get("audience");
      return {
        ...shared,
        visibility: fields.get("visibility"),
        madeForKids:
          audience === "kids"
            ? true
            : audience === "general"
              ? false
              : undefined,
      };
    }
    case "tiktok":
      return {
        ...shared,
        privacy: fields.get("privacy"),
        confirmed: fields.has("confirmed"),
        allowComments: fields.has("allowComments"),
        allowDuet: fields.has("allowDuet"),
        allowStitch: fields.has("allowStitch"),
        ownBrand: fields.has("ownBrand"),
        paidPartnership: fields.has("paidPartnership"),
        videoDurationS: Number(fields.get("videoDurationS")),
      };
  }
}
