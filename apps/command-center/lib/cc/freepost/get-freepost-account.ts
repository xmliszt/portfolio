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
  if (runtime.kind === "error") return runtime;
  if (
    !isJsonObject(runtime.data) ||
    runtime.data.accountId !== id ||
    runtime.data.platform !== "xiaohongshu"
  ) {
    return {
      kind: "error",
      message: "Freepost did not confirm the Desktop account.",
    } as const;
  }
  if (runtime.data.environmentKind !== "LOCAL_RUNNER") {
    return {
      kind: "error",
      message:
        "Assign the Xiaohongshu account to Freepost Desktop to use free scheduling.",
    } as const;
  }
  if (
    runtime.data.runnerOffline === true ||
    runtime.data.executionAvailable !== true
  ) {
    return {
      kind: "error",
      message:
        "Freepost Desktop is offline or unavailable. Open it and check the account connection.",
    } as const;
  }
  if (
    runtime.data.riskPaused === true ||
    runtime.data.accountStatus !== "ACTIVE"
  ) {
    return {
      kind: "error",
      message: "Check the Xiaohongshu account status in Freepost Desktop.",
    } as const;
  }
  return {
    kind: "ok",
    account: {
      id,
      externalId: account.externalId,
      nextAllowedPublishAt:
        typeof account.nextAllowedPublishAt === "string"
          ? account.nextAllowedPublishAt
          : null,
    },
  } as const;
}
