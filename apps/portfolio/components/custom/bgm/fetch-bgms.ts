"use server";

import type { Tables } from "@/lib/supabase/__generated__/types";
import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

export async function fetchBGMs() {
  const sql = getPortfolioDatabase();
  const apiOrigin = process.env.SUPABASE_DB_URL;
  if (!sql || !apiOrigin) return { bgms: [] };
  const bgms = await sql<Tables<{ schema: "portfolio" }, "bgms">[]>`
    select id, title, artist, external_url from portfolio.bgms
  `;
  return {
    bgms: bgms.map((bgm) => ({
      ...bgm,
      public_url: `${apiOrigin}/storage/v1/object/public/bgm/${encodeURIComponent(bgm.id)}.mp3`,
    })),
  };
}
