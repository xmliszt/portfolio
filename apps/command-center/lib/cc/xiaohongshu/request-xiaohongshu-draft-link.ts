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
type DraftPayload = { title: string; content: string } & (
  | { type: "normal"; images: string[] }
  | { type: "video"; video: string; cover?: string }
);

type DraftLinkResult =
  | { kind: "ok"; url: string; qrCode: string | undefined }
  | { kind: "error"; message: string }
  | {
      kind: "uncertain";
      reason: "timeout" | "request" | "http" | "response";
      status?: number;
    };

export async function requestXiaohongshuDraftLink(
  draft: DraftPayload
): Promise<DraftLinkResult> {
  const key = process.env.CC_MYAIBOT_API_KEY?.trim();
  if (!key) {
    return {
      kind: "error",
      message: "Set up Xiaohongshu draft transfer first.",
    };
  }
  const signal = AbortSignal.timeout(20_000);
  try {
    const response = await fetch(`${MYAIBOT_ORIGIN}/api/rednote/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, api_key: key }),
      cache: "no-store",
      redirect: "error",
      signal,
    });
    if (!response.ok) {
      const message = REQUEST_ERRORS[response.status];
      return message === undefined
        ? { kind: "uncertain", reason: "http", status: response.status }
        : { kind: "error", message };
    }
    const result: unknown = await response.json().catch(() => undefined);
    if (
      isJsonObject(result) &&
      result.success === true &&
      isJsonObject(result.data)
    ) {
      const { id, url } = result.data;
      const recoveredUrl =
        typeof id === "string" &&
        /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
          ? `${MYAIBOT_ORIGIN}/rednote/publish/${id}`
          : undefined;
      const link = readXiaohongshuPhoneLink({ url: url ?? recoveredUrl });
      if (link !== undefined) {
        const qrCode = await toDataURL(link.url, { width: 320 }).catch(
          () => undefined
        );
        return { kind: "ok", url: link.url, qrCode };
      }
    }
    return {
      kind: "uncertain",
      reason: signal.aborted ? "timeout" : "response",
      status: response.status,
    };
  } catch {
    return {
      kind: "uncertain",
      reason: signal.aborted ? "timeout" : "request",
    };
  }
}
