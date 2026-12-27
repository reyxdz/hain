import "server-only";
import { cache } from "react";
import { db } from "../db";

export const getRestaurant = cache(async (slug: string) => {
  const { data } = await db
    .from("restaurants")
    .select("id, slug, name, accent_color, logo_url, handover")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle()
    .throwOnError();
  return data;
});

export async function getTable(code: string) {
  const { data } = await db
    .from("dining_tables")
    .select("id, label, restaurant:restaurants!inner(id, slug)")
    .eq("code", code)
    .eq("is_active", true)
    .eq("restaurants.is_active", true)
    .maybeSingle()
    .throwOnError();
  return data;
}

export type MenuCategory = Awaited<ReturnType<typeof getMenu>>[number];
export type MenuEntry = MenuCategory["items"][number];

export async function getMenu(restaurantId: string) {
  const { data } = await db
    .from("menu_categories")
    .select(
      `id, name, items:menu_items(
        id, name, description, priceCentavos:price_centavos, isSoldOut:is_sold_out, photoUrl:photo_url,
        optionGroups:option_groups(
          id, name, minChoices:min_choices, maxChoices:max_choices,
          options(id, name, priceCentavos:price_centavos)
        )
      )`,
    )
    .eq("restaurant_id", restaurantId)
    .order("position")
    .order("position", { referencedTable: "menu_items" })
    .order("position", { referencedTable: "menu_items.option_groups" })
    .order("position", { referencedTable: "menu_items.option_groups.options" })
    .throwOnError();
  return data.filter(({ items }) => items.length > 0);
}
