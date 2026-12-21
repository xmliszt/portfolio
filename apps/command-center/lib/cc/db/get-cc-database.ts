import "server-only";

import { cache } from "react";
import { createAppDatabase } from "@portfolio/shared/create-app-database";
import { after } from "next/server";

const POSTGRES_TEXT_ARRAY_OID = 1009;

let database:
  | { sql: ReturnType<typeof createCcDatabase>; activeUses: number }
  | undefined;

export type CcTransaction = Parameters<
  Parameters<ReturnType<typeof createCcDatabase>["begin"]>[1]
>[0];

export async function withCcTransaction<T>(
  callback: (_transaction: CcTransaction) => Promise<T>
) {
  const sql = createCcDatabase();
  try {
    return await sql.begin(callback);
  } finally {
    await sql.end({ timeout: 1 });
  }
}

export const getCcDatabase = cache(function getCcDatabase() {
  const current = database ?? { sql: createCcDatabase(), activeUses: 0 };
  after(() => {
    current.activeUses -= 1;
    if (current.activeUses > 0) return;
    database = undefined;
    return current.sql.end({ timeout: 1 });
  });
  current.activeUses += 1;
  database = current;
  return current.sql;
});

function createCcDatabase() {
  const connectionString = process.env.APP_DATABASE_URL;
  if (!connectionString) throw new Error("APP_DATABASE_URL is required.");

  const url = new URL(connectionString);
  if (url.hostname.endsWith(".pooler.supabase.com") && url.port === "6543") {
    url.port = "5432";
  }
  const sql = createAppDatabase(url.href);
  sql.options.fetch_types = true;
  sql.options.parsers[1082] = (value: string) => value;
  sql.options.parsers[1184] = (value: string) =>
    value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  sql.options.parsers[20] = (value: string) => Number(value);
  return Object.assign(sql, {
    textArray: (values: readonly string[]) =>
      sql.array([...values], POSTGRES_TEXT_ARRAY_OID),
  });
}
