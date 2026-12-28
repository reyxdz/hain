import "server-only";
import { cache } from "react";
import { queryMenu } from "@/features/menu/query-menu";
import { db } from "../db";

export const getRestaurant = cache(async (slug: string) => {
  const { data } = await db
    .from("restaurants")
    .select("id, slug, name, main_color, second_color, logo_path, cover_path, handover")
    .eq("slug", slug)
    .eq("is_active", true)
    // Not open until the owner has added a logo.
    .not("logo_path", "is", null)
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
    .not("restaurants.logo_path", "is", null)
    .maybeSingle()
    .throwOnError();
  return data;
}

export type MenuCategory = Awaited<ReturnType<typeof getMenu>>[number];
export type MenuEntry = MenuCategory["items"][number];

export async function getMenu(restaurantId: string) {
  const categories = await queryMenu(db, restaurantId);
  return categories.filter(({ items }) => items.length > 0);
}

/** The logo itself, for pictures drawn on our server. Null when there is none. */
export async function getLogo(path: string | null) {
  if (!path) return null;
  const { data } = await db.storage.from("photos").download(path);
  return (
    data && `data:image/png;base64,${Buffer.from(await data.arrayBuffer()).toString("base64")}`
  );
}
