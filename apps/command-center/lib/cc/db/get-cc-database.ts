import "server-only";

import { createAppDatabase } from "@portfolio/shared/create-app-database";

let database: ReturnType<typeof createAppDatabase> | undefined;

export function getCcDatabase() {
  if (database !== undefined) return database;

  const url = process.env.APP_DATABASE_URL;
  if (!url) throw new Error("APP_DATABASE_URL is required.");

  const sql = createAppDatabase(url);
  sql.options.fetch_types = true;
  sql.options.parsers[1082] = (value: string) => value;
  sql.options.parsers[1184] = (value: string) =>
    value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  sql.options.parsers[20] = (value: string) => Number(value);
  database = sql;
  return sql;
}
