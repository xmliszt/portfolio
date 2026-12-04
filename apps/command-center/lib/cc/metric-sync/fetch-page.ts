import "server-only";

const TIMEOUT_MS = 15_000;

/** Fetch `url` as `userAgent`, following redirects, and return the final URL and body, or the HTTP status and reason it failed; never throws. */
export async function fetchPage(options: { url: string; userAgent: string }) {
  try {
    const response = await fetch(options.url, {
      headers: {
        "User-Agent": options.userAgent,
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      return {
        kind: "error",
        message: `HTTP ${response.status} from ${new URL(response.url).host}`,
      } as const;
    }
    return {
      kind: "ok",
      url: response.url,
      html: await response.text(),
    } as const;
  } catch (error) {
    return {
      kind: "error",
      message: error instanceof Error ? error.message : String(error),
    } as const;
  }
}
