import "server-only";

import { toDataURL } from "qrcode";

import { isJsonObject } from "@/lib/cc/is-json-object";

import {
  MYAIBOT_ORIGIN,
  readXiaohongshuPhoneLink,
} from "./read-xiaohongshu-phone-link";

const REQUEST_ERRORS: { [status: number]: string | undefined } = {
  400: "Check the title and caption, and use images at least 720 × 960 pixels or one video with an optional cover.",
  401: "Check the Xiaohongshu draft transfer key.",
  402: "The Xiaohongshu draft transfer account is out of calls.",
  429: "Wait a minute before preparing another Xiaohongshu draft.",
};
const UNCONFIRMED_LINK =
  "CC could not confirm the phone link. Preparing again may use another call.";

type DraftPayload = { title: string; content: string } & (
  | { type: "normal"; images: string[] }
  | { type: "video"; video: string; cover?: string }
);

export async function requestXiaohongshuDraftLink(draft: DraftPayload) {
  const key = process.env.CC_MYAIBOT_API_KEY?.trim();
  if (!key) {
    return {
      kind: "error",
      message: "Set up Xiaohongshu draft transfer first.",
    } as const;
  }
  try {
    const response = await fetch(`${MYAIBOT_ORIGIN}/api/rednote/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, api_key: key }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      if (response.status >= 500 || response.status === 408) {
        return { kind: "uncertain", message: UNCONFIRMED_LINK } as const;
      }
      const message =
        REQUEST_ERRORS[response.status] ??
        `The Xiaohongshu draft service returned HTTP ${response.status}.`;
      return { kind: "error", message } as const;
    }
    const result: unknown = await response.json();
    if (
      isJsonObject(result) &&
      result.success === true &&
      isJsonObject(result.data)
    ) {
      const link = readXiaohongshuPhoneLink({ url: result.data.url });
      if (link !== undefined) {
        const qrCode = await toDataURL(link.url, { width: 320 }).catch(
          () => undefined
        );
        return { kind: "ok", url: link.url, qrCode } as const;
      }
    }
    return {
      kind: "uncertain",
      message: UNCONFIRMED_LINK,
    } as const;
  } catch {
    return {
      kind: "uncertain",
      message: UNCONFIRMED_LINK,
    } as const;
  }
}
