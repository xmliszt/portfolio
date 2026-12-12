import "server-only";

import type { TablesInsert } from "@/lib/cc/supabase/__generated__/types";

import { getCcDatabase } from "./get-cc-database";

type PostFields = Partial<TablesInsert<{ schema: "command_center" }, "posts">>;

export function toCcPostFields(fields: PostFields) {
  const sql = getCcDatabase();
  const { assets, hashtags, ...rest } = fields;
  return {
    ...Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value !== undefined)
    ),
    ...(assets === undefined ? {} : { assets: sql.json(assets) }),
    ...(hashtags === undefined ? {} : { hashtags: sql.textArray(hashtags) }),
  };
}
