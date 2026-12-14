import { isJsonObject } from "@/lib/cc/is-json-object";

export const MYAIBOT_ORIGIN = "https://www.myaibot.vip";

export function readXiaohongshuPhoneLink(value: unknown) {
  if (
    !isJsonObject(value) ||
    typeof value.url !== "string" ||
    !URL.canParse(value.url)
  )
    return undefined;
  const url = new URL(value.url);
  if (
    url.origin !== MYAIBOT_ORIGIN ||
    url.username !== "" ||
    url.password !== "" ||
    url.href.length > 512 ||
    !/^\/rednote\/publish\/[a-z0-9-]+$/i.test(url.pathname)
  )
    return undefined;
  const qrCode =
    typeof value.qrCode === "string" &&
    value.qrCode.length < 100_000 &&
    /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value.qrCode)
      ? value.qrCode
      : undefined;
  return { url: url.href, qrCode };
}
