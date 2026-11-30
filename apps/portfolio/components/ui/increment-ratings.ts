"use server";

import type { Tables } from "@/lib/supabase/__generated__/types";
import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

type IncrementRatingsOptions = {
  id: string;
  direction: "up" | "down";
};

export async function updateRatings(options: IncrementRatingsOptions) {
  const sql = getPortfolioDatabase();
  if (!sql) return { positive_rating: 0, negative_rating: 0 };

  const positive = options.direction === "up" ? 1 : 0;
  const negative = options.direction === "down" ? 1 : 0;
  const [rating] = await sql<Tables<{ schema: "portfolio" }, "ratings">[]>`
    insert into portfolio.ratings (id, positive_rating, negative_rating)
    values (${options.id}, ${positive}, ${negative})
    on conflict (id) do update set
      positive_rating = case when excluded.positive_rating = 1
        then coalesce(ratings.positive_rating, 0) + 1 else ratings.positive_rating end,
      negative_rating = case when excluded.negative_rating = 1
        then coalesce(ratings.negative_rating, 0) + 1 else ratings.negative_rating end
    returning id, positive_rating::float8, negative_rating::float8, comment
  `;
  return rating;
}
