import { CC_ORIGIN } from "@portfolio/shared/origins";

import { getCcRequestOrigin } from "@/lib/cc/get-cc-request-origin";

export function getCcAuthOrigin(
  request: Parameters<typeof getCcRequestOrigin>[0]
) {
  const origin = getCcRequestOrigin(request);
  if (origin === CC_ORIGIN) return origin;

  const deploymentHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  if (deploymentHosts.some((host) => host && origin === `https://${host}`)) {
    return origin;
  }

  const { hostname } = new URL(origin);
  if (
    process.env.NODE_ENV === "development" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(hostname)
  ) {
    return origin;
  }
  return undefined;
}
