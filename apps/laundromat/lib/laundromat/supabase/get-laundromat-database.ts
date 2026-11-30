import "server-only";

import { createAppDatabase } from "@portfolio/shared/create-app-database";

export type LaundromatSql = ReturnType<typeof createAppDatabase>;

const connectionString = process.env.APP_DATABASE_URL;
const sql = connectionString ? createAppDatabase(connectionString) : undefined;

export function getLaundromatDatabase() {
  return sql;
}
