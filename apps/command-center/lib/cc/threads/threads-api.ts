import { CC_ORIGIN } from "@portfolio/shared/origins";

export const THREADS_GRAPH_ORIGIN = "https://graph.threads.com";

export const THREADS_AUTHORIZE_URL = "https://threads.com/oauth/authorize";

export const THREADS_SCOPES = [
  "threads_basic",
  "threads_manage_insights",
  "threads_keyword_search",
  "threads_content_publish",
  "threads_manage_replies",
];

export const THREADS_CALLBACK_PATH = "/api/cc/threads/callback";

export const THREADS_REDIRECT_URI = `${CC_ORIGIN}${THREADS_CALLBACK_PATH}`;

export const THREADS_STATE_COOKIE = "cc_threads_state";
