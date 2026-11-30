import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

export async function fetchPostViews() {
  const sql = getPortfolioDatabase();
  if (!sql) return [];
  return sql<{ slug: string; view: number }[]>`
    select slug, view::float8 as view from portfolio.post_views
  `;
}
