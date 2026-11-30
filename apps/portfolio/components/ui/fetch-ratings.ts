"use server";

import type { Tables } from "@/lib/supabase/__generated__/types";
import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

type FetchRatingsOptions = {
  id: string;
};

export async function fetchRatings(options: FetchRatingsOptions) {
  const sql = getPortfolioDatabase();
  if (!sql) return { positive_rating: 0, negative_rating: 0 };
  const ratings = await sql<Tables<{ schema: "portfolio" }, "ratings">[]>`
    select id, positive_rating::float8, negative_rating::float8, comment
    from portfolio.ratings where id = ${options.id}
  `;
  return ratings.at(0) ?? { positive_rating: 0, negative_rating: 0 };
}
