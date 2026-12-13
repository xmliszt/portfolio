"use server";

import { CC_ORIGIN } from "@portfolio/shared/origins";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { isJsonObject } from "@/lib/cc/is-json-object";
import { isManagedPublishPlatform } from "@/lib/cc/managed-publish/is-managed-publish-platform";
import { requestUniPost } from "@/lib/cc/managed-publish/request-unipost";

const AUTH_HOSTS = [
  "accounts.google.com",
  "facebook.com",
  "instagram.com",
  "linkedin.com",
  "tiktok.com",
  "unipost.dev",
];

export async function startUniPostConnect(options: {
  platform: string;
  profileId: string;
}) {
  await requireCcOwner();
  if (
    !isManagedPublishPlatform(options.platform) ||
    options.profileId.trim() === ""
  ) {
    return {
      kind: "error",
      message: "Choose a platform and UniPost profile first.",
    } as const;
  }
  const result = await requestUniPost({
    path: "/oauth/connect",
    body: {
      profile_id: options.profileId,
      platform: options.platform,
      redirect_url: `${CC_ORIGIN}/settings`,
    },
  });
  if (result.kind === "error") {
    return { kind: "error", message: result.message } as const;
  }
  const data = result.data;
  if (
    isJsonObject(data) &&
    typeof data.auth_url === "string" &&
    URL.canParse(data.auth_url)
  ) {
    const url = new URL(data.auth_url);
    if (
      url.protocol === "https:" &&
      url.username === "" &&
      url.password === "" &&
      AUTH_HOSTS.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
      )
    ) {
      return { kind: "ok", url: url.href } as const;
    }
  }
  return {
    kind: "error",
    message: "UniPost returned an invalid sign-in URL.",
  } as const;
}
