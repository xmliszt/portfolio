"use server";

import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

import { posts } from "#site/content";

type IncrementPostViewOptions = {
  slug: string;
};

export async function incrementPostView(options: IncrementPostViewOptions) {
  if (!posts.some((post) => post.slug === options.slug)) {
    throw new Error(`Unknown post: ${options.slug}`);
  }
  const sql = getPortfolioDatabase();
  if (!sql) return { views: 0 };

  const [row] = await sql<{ views: number }[]>`
    insert into portfolio.post_views (slug, view)
    values (${options.slug}, 1)
    on conflict (slug) do update set view = post_views.view + 1
    returning view::float8 as views
  `;

  return row;
}
