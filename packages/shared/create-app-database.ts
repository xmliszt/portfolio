import "server-only";

import postgres from "postgres";

export function createAppDatabase(connectionString: string) {
  const { hostname } = new URL(connectionString);
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  const poolerOptions = {
    max: 1,
    max_pipeline: 1,
    prepare: false,
    fetch_types: false,
    idle_timeout: 10,
    ssl: isLocal ? false : { rejectUnauthorized: true, servername: hostname },
  };
  return postgres(connectionString, poolerOptions);
}
