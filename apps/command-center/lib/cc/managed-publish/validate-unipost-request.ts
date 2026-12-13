import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

import { requestUniPost } from "./request-unipost";

export async function validateUniPostRequest(body: object) {
  const result = await requestUniPost({ path: "/posts/validate", body });
  if (result.kind === "error") return result.message;
  const validation = result.data;
  if (!isJsonObject(validation))
    return "UniPost returned an unreadable validation result.";
  if (validation.valid === true) return undefined;
  const errors = Array.isArray(validation.errors) ? validation.errors : [];
  const codes = errors.flatMap((error) =>
    isJsonObject(error) &&
    typeof error.code === "string" &&
    /^[\w-]{1,80}$/.test(error.code)
      ? [error.code]
      : []
  );
  const summary =
    codes.length === 0 ? "" : ` (${[...new Set(codes)].join(", ")})`;
  return `UniPost rejected this post${summary}. Review its media and publishing options.`;
}
