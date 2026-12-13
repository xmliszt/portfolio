import "server-only";

import type { PostRow } from "@/lib/cc/data/cc-rows";

import { checkManagedAccount } from "./check-managed-account";
import type { ManagedPublishPlatform } from "./platforms";
import { prepareManagedPost } from "./prepare-managed-post";
import { readManagedPublishOptions } from "./read-managed-publish-options";

export async function validateManagedPublish(options: {
  post: PostRow;
  platform: ManagedPublishPlatform;
  value: unknown;
}) {
  const settings = readManagedPublishOptions({
    platform: options.platform,
    value: options.value,
  });
  if (settings === undefined) {
    return {
      kind: "error",
      message: "Select the account and complete the publishing options first.",
    } as const;
  }
  const prepared = prepareManagedPost({ post: options.post, settings });
  if (prepared.kind === "error") return prepared;
  const error = await checkManagedAccount(prepared.post);
  return error === undefined
    ? ({ kind: "ok", settings } as const)
    : ({ kind: "error", message: error } as const);
}
