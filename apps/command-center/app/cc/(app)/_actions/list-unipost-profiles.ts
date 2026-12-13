"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { isJsonObject } from "@/lib/cc/is-json-object";
import { requestUniPost } from "@/lib/cc/managed-publish/request-unipost";

export async function listUniPostProfiles() {
  await requireCcOwner();
  const result = await requestUniPost({ path: "/profiles" });
  if (result.kind === "error") {
    return { kind: "error", message: result.message } as const;
  }
  const data = result.data;
  if (!Array.isArray(data)) {
    return {
      kind: "error",
      message: "UniPost returned an unreadable profile list.",
    } as const;
  }
  const profiles = data.flatMap((row): { id: string; name: string }[] =>
    isJsonObject(row) &&
    typeof row.id === "string" &&
    typeof row.name === "string"
      ? [{ id: row.id, name: row.name }]
      : []
  );
  return { kind: "ok", profiles } as const;
}
