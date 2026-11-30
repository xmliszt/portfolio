import "server-only";

import type { LaundromatSql } from "@/lib/laundromat/supabase/get-laundromat-database";

const UNIQUE_VIOLATION = "23505";

type FulfillTipOptions = {
  client: LaundromatSql;
  sessionId: string;
  amountCents: number;
  tokenHash: string;
  email: string | undefined;
  uses: number;
};

/** Record the paid Checkout Session `sessionId` with the payer's `email` and its token's `uses` as the next coin in the jar through `fulfill_tip` and return it with its recorded `uses` as `recorded`, the same coin (with `email` filled in if it had none) when it is already recorded; `duplicate-hash` when another tip already holds `tokenHash`, and throw on any other database error. */
export async function fulfillTip(options: FulfillTipOptions) {
  try {
    const [row] = await options.client<
      { number: number; created_at: string; uses: number }[]
    >`
      select number, pg_catalog.to_jsonb(created_at) as created_at, uses
      from laundro_cafe.fulfill_tip(
        ${options.sessionId}::text, ${options.amountCents}::integer, ${options.tokenHash}::text,
        ${options.email ?? null}::text, ${options.uses}::integer
      )
    `;
    if (row === undefined) throw new Error("fulfill_tip returned no row");
    return {
      kind: "recorded",
      coin: { number: row.number, createdAt: row.created_at },
      uses: row.uses,
    } as const;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === UNIQUE_VIOLATION
    ) {
      return { kind: "duplicate-hash" } as const;
    }
    throw error;
  }
}
