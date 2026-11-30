import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

import { ImageDialog } from "./image-dialog";

export async function PhotoBentoGrid() {
  const sql = getPortfolioDatabase();
  const apiOrigin = process.env.SUPABASE_DB_URL;
  if (!sql || !apiOrigin) {
    return <div>Photos are unavailable in this environment.</div>;
  }

  const photos = await sql<{ id: string; name: string }[]>`
    select id, name from portfolio.list_photo_names()
  `.catch(() => undefined);
  if (!photos) return <div>Error loading photos...</div>;

  return (
    <div className="grid w-full grid-cols-1 gap-4 p-4 lg:grid-cols-2">
      {photos.map((photo) => (
        <ImageDialog
          key={photo.id}
          src={`${apiOrigin}/storage/v1/object/public/photos/${encodeURIComponent(photo.name)}`}
          alt={photo.name}
        />
      ))}
    </div>
  );
}
