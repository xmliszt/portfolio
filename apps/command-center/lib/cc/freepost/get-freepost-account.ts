import "server-only";

import { isJsonObject } from "@/lib/cc/is-json-object";

import { requestFreepost } from "./request-freepost";

export async function getFreepostAccount() {
  const configuredId = process.env.CC_FREEPOST_XIAOHONGSHU_ACCOUNT_ID?.trim();
  if (!process.env.CC_FREEPOST_API_KEY?.trim()) {
    return {
      kind: "error",
      message: "Freepost scheduling is not configured.",
    } as const;
  }

  const accounts = await requestFreepost({ path: "/accounts" });
  if (accounts.kind === "error") return accounts;
  const matches = Array.isArray(accounts.data)
    ? accounts.data
        .filter(isJsonObject)
        .filter(
          (row) =>
            row.platform === "xiaohongshu" &&
            (!configuredId || row.id === configuredId)
        )
    : [];
  if (matches.length > 1) {
    return {
      kind: "error",
      message:
        "Set CC_FREEPOST_XIAOHONGSHU_ACCOUNT_ID to pin one Xiaohongshu account.",
    } as const;
  }
  const account = matches.at(0);
  if (
    !account ||
    typeof account.id !== "string" ||
    !account.id ||
    typeof account.externalId !== "string" ||
    !account.externalId
  ) {
    return {
      kind: "error",
      message:
        "No matching Xiaohongshu account is available to this Freepost key.",
    } as const;
  }
  const id = account.id;
  if (account.status !== "ACTIVE") {
    return {
      kind: "error",
      message:
        "Reconnect or check the Xiaohongshu account in Freepost Desktop.",
    } as const;
  }
  const runtime = await requestFreepost({
    path: `/accounts/${encodeURIComponent(id)}/warmup`,
  });
  if (runtime.kind === "error") {
    return {
      kind: "error",
      message: `Could not verify the Freepost Desktop connection. ${runtime.message}`,
    } as const;
  }
  const environment =
    isJsonObject(runtime.data) &&
    runtime.data.accountId === id &&
    runtime.data.platform === "xiaohongshu"
      ? runtime.data
      : undefined;
  if (environment?.environmentKind === "BROWSER_PROFILE") {
    return {
      kind: "error",
      message:
        "This account uses Freepost Cloud Browser. Connect it in Freepost Desktop to schedule on the Free plan.",
    } as const;
  }
  if (environment?.environmentKind !== "LOCAL_RUNNER") {
    return {
      kind: "error",
      message:
        "Freepost did not confirm a Desktop connection for this account. Check the account in Freepost Desktop.",
    } as const;
  }
  if (environment.runnerOffline === true) {
    return {
      kind: "error",
      message:
        "Freepost reports Desktop is offline. Open the app and check its connection.",
    } as const;
  }
  return {
    kind: "ok",
    account: {
      id,
      externalId: account.externalId,
      runnerStatusReported: environment.runnerOffline === false,
      nextAllowedPublishAt:
        typeof account.nextAllowedPublishAt === "string"
          ? account.nextAllowedPublishAt
          : null,
    },
  } as const;
}
