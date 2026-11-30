import { existsSync, readFileSync } from "node:fs";

export function readSupabaseSql(path: string) {
  const appFile = new URL(`../../../${path}`, import.meta.url);
  const repoFile = new URL(`../../../../../${path}`, import.meta.url);
  return readFileSync(existsSync(appFile) ? appFile : repoFile, "utf8");
}
