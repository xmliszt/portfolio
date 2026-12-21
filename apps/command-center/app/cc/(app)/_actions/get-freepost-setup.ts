"use server";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { getFreepostAccount } from "@/lib/cc/freepost/get-freepost-account";

export async function getFreepostSetup() {
  await requireCcOwner();
  return getFreepostAccount();
}
