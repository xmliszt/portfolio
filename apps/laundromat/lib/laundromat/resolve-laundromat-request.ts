import type { LaundromatLocale } from "./i18n/laundromat-locales";
import {
  LAUNDROMAT_BASE_PATH,
  LAUNDROMAT_ORIGIN,
  PORTFOLIO_HOSTNAMES,
  REDIRECTED_LAUNDROMAT_HOSTNAMES,
} from "./hosts";

type LaundromatRequest = {
  hostname: string;
  pathname: string;
  search: string;
  locale: LaundromatLocale;
};

type LaundromatRequestResolution =
  | { kind: "rewrite"; pathname: string }
  | { kind: "redirect"; url: string }
  | { kind: "pass" };

export function resolveLaundromatRequest(
  request: LaundromatRequest
): LaundromatRequestResolution {
  const hostname = request.hostname.toLowerCase();
  const isUnderBasePath =
    request.pathname === LAUNDROMAT_BASE_PATH ||
    request.pathname.startsWith(`${LAUNDROMAT_BASE_PATH}/`);

  if (REDIRECTED_LAUNDROMAT_HOSTNAMES.includes(hostname)) {
    return {
      kind: "redirect",
      url: `${LAUNDROMAT_ORIGIN}${request.pathname}${request.search}`,
    };
  }

  if (PORTFOLIO_HOSTNAMES.includes(hostname) && isUnderBasePath) {
    const pathname = request.pathname.slice(LAUNDROMAT_BASE_PATH.length) || "/";
    return { kind: "redirect", url: `${LAUNDROMAT_ORIGIN}${pathname}${request.search}` };
  }

  if (request.pathname === "/" || request.pathname === LAUNDROMAT_BASE_PATH) {
    return { kind: "rewrite", pathname: `${LAUNDROMAT_BASE_PATH}/${request.locale}` };
  }

  if (isUnderBasePath) return { kind: "pass" };
  return { kind: "rewrite", pathname: `${LAUNDROMAT_BASE_PATH}${request.pathname}` };
}
