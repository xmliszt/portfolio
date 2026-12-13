import { isJsonObject } from "@/lib/cc/is-json-object";

export function readProviderPostId(data: unknown) {
  if (!isJsonObject(data)) return undefined;
  return typeof data.id === "string" && data.id.trim() !== ""
    ? data.id
    : undefined;
}
