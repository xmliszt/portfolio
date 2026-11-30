import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import { CC_FOCUS_COOKIE } from "@/lib/cc/campaign-focus-cookie";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { getOptionalCcRow } from "@/lib/cc/db/get-optional-cc-row";

import { getCurrentCampaign } from "./get-current-campaign";

/** Return the campaign named by the focus cookie, or `getCurrentCampaign()` when the cookie is unset or names no campaign. */
export const getFocusedCampaign = cache(async () => {
  const focusedId = (await cookies()).get(CC_FOCUS_COOKIE)?.value;
  if (focusedId === undefined || !/^[0-9a-f-]{36}$/.test(focusedId)) {
    return getCurrentCampaign();
  }
  const sql = getCcDatabase();
  const data = getOptionalCcRow(
    await sql<CcRow<"campaigns">[]>`
    select *
    from command_center.campaigns
    where id = ${focusedId}
  `
  );
  return data ?? getCurrentCampaign();
});
