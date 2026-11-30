import { unstable_cache } from "next/cache";
import { connection } from "next/server";

import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

export async function fetchPostViews() {
  const sql = getPortfolioDatabase();
  if (!sql) return [];
  await connection();
  return unstable_cache(
    async () => sql<{ slug: string; view: number }[]>`
      select slug, view::float8 as view from portfolio.post_views
    `,
    ["portfolio-post-views"],
    { revalidate: 3600 }
  )();
}
