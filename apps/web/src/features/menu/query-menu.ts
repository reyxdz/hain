import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/server/db.types";

/** A restaurant's whole menu, in order. Guests and the owner see the same one. */
export async function queryMenu(client: SupabaseClient<Database>, restaurantId: string) {
  const { data } = await client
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
  return data;
}
