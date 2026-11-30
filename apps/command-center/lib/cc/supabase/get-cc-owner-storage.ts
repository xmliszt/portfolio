import "server-only";

import { isCcOwnerEmail } from "@/lib/cc/auth/is-cc-owner-email";
import { CC_ASSETS_BUCKET } from "@/lib/cc/post-asset";

import { createCcAuthClient } from "./create-cc-auth-client";

export async function getCcOwnerStorage() {
  const supabase = await createCcAuthClient();
  if (!supabase) throw new Error("Command Center storage is unavailable.");
  const { data, error } = await supabase.auth.getUser();
  if (error || !isCcOwnerEmail(data.user?.email)) {
    throw new Error("Command Center owner access is required.");
  }
  const { data: verified, error: claimsError } =
    await supabase.auth.getClaims();
  const appMetadata = verified?.claims.app_metadata;
  if (
    claimsError ||
    data.user?.app_metadata.cc_storage_owner !== true ||
    typeof appMetadata !== "object" ||
    appMetadata === null ||
    !("cc_storage_owner" in appMetadata) ||
    appMetadata.cc_storage_owner !== true
  ) {
    throw new Error(
      "Sign out and sign in again to access Command Center assets."
    );
  }
  return supabase.storage.from(CC_ASSETS_BUCKET);
}
