import "server-only";

import { createAppDatabase } from "@portfolio/shared/create-app-database";
import { after } from "next/server";

export type LaundromatSql = ReturnType<typeof createAppDatabase>;

const connectionString = process.env.APP_DATABASE_URL;

export function getLaundromatDatabase() {
  if (!connectionString) return undefined;
  const sql = createAppDatabase(connectionString);
  after(() => sql.end({ timeout: 1 }));
  return sql;
}
