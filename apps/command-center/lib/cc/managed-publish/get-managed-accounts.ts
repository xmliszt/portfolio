import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

import type { ManagedPublishPlatform } from "./platforms";
import { requestUniPost } from "./request-unipost";

export type ManagedPublishAccount = { id: string; name: string };

export async function getManagedAccounts(platform: ManagedPublishPlatform) {
  const response = await requestUniPost({ path: "/accounts" });
  if (response.kind === "error") return response;
  if (!Array.isArray(response.data)) {
    return {
      kind: "error",
      message: "UniPost returned an unreadable account list.",
    } as const;
  }
  const accounts = response.data.flatMap((row): ManagedPublishAccount[] => {
    if (
      !isJsonObject(row) ||
      row.platform !== platform ||
      typeof row.id !== "string" ||
      row.status !== "active"
    ) {
      return [];
    }
    const name =
      typeof row.account_name === "string" && row.account_name.trim() !== ""
        ? row.account_name
        : row.id;
    return [{ id: row.id, name }];
  });
  return { kind: "ok", accounts } as const;
}
