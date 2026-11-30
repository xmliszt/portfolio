import { THREADS_AUTHORIZE_URL, THREADS_SCOPES } from "./threads-api";

export function buildThreadsAuthorizeUrl(options: {
  appId: string;
  state: string;
  redirectUri: string;
}) {
  const url = new URL(THREADS_AUTHORIZE_URL);
  url.searchParams.set("client_id", options.appId);
  url.searchParams.set("redirect_uri", options.redirectUri);
  url.searchParams.set("scope", THREADS_SCOPES.join(","));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", options.state);
  return url;
}
