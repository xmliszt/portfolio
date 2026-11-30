import "server-only";

import type { GetCcAssetStorage } from "@/lib/cc/supabase/cc-asset-storage";

/** Return the bytes of the object at `path` in the assets bucket. */
export async function downloadAsset(options: {
  path: string;
  getAssetStorage: GetCcAssetStorage;
}) {
  const { data, error } = await (
    await options.getAssetStorage()
  ).download(options.path);
  if (error) throw error;
  return data;
}
