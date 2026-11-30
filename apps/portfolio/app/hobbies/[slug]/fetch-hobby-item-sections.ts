import type { Tables } from "@/lib/supabase/__generated__/types";
import { getPortfolioDatabase } from "@/lib/supabase/get-portfolio-database";

type HobbyItemGroup = Pick<
  Tables<{ schema: "portfolio" }, "hobby_item_groups">,
  "id" | "title" | "item_kind" | "sort_order"
>;

type HobbyItem = Pick<
  Tables<{ schema: "portfolio" }, "hobby_items">,
  | "group_id"
  | "title"
  | "subtitle"
  | "creator"
  | "year"
  | "image_url"
  | "external_url"
  | "sort_order"
>;

export type HobbyItemSection = {
  id: HobbyItemGroup["id"];
  title: HobbyItemGroup["title"];
  itemKind: HobbyItemGroup["item_kind"];
  items: HobbyItem[];
};

export async function fetchHobbyItemSections(
  hobbySlug: string
): Promise<HobbyItemSection[]> {
  const sql = getPortfolioDatabase();
  if (!sql) return [];
  const groups = await sql<HobbyItemGroup[]>`
    select id::float8, title, item_kind, sort_order
    from portfolio.hobby_item_groups where hobby_slug = ${hobbySlug}
    order by sort_order
  `;
  if (groups.length === 0) return [];

  const groupIds = groups.map((group) => group.id);
  const items = await sql<HobbyItem[]>`
    select group_id::float8, title, subtitle, creator, year, image_url, external_url, sort_order
    from portfolio.hobby_items where group_id in ${sql(groupIds)}
    order by sort_order
  `;

  const itemsByGroupId = new Map<HobbyItem["group_id"], HobbyItem[]>();
  for (const item of items) {
    const existingItems = itemsByGroupId.get(item.group_id) ?? [];
    existingItems.push(item);
    itemsByGroupId.set(item.group_id, existingItems);
  }

  return groups.map((group) => ({
    id: group.id,
    title: group.title,
    itemKind: group.item_kind,
    items: itemsByGroupId.get(group.id) ?? [],
  }));
}
