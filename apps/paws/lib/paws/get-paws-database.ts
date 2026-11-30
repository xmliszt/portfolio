import { createAppDatabase } from "@portfolio/shared/create-app-database";

const connectionString = process.env.APP_DATABASE_URL;
const sql = connectionString ? createAppDatabase(connectionString) : undefined;

export function getPawsDatabase() {
  if (sql === undefined) throw new Error("APP_DATABASE_URL is required.");
  return sql;
}
