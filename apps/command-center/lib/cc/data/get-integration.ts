import "server-only";

import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

/** Return the stored connection for `provider`, or `undefined` when it is not connected. */
export async function getIntegration(options: { provider: "threads" }) {
  const sql = getCcDatabase();
  const data = getOptionalCcRow(
    await sql<CcRow<"integrations">[]>`
    select *
    from command_center.integrations
    where provider = ${options.provider}
  `
  );
  return data ?? undefined;
}
