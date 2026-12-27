import { supabase } from "@/features/staff/api";
import type { MenuEntry } from "@/server/services/restaurants";
import { queryMenu } from "../menu/query-menu";

export const getMenu = (restaurantId: string) => queryMenu(supabase, restaurantId);

type SavedItem = Omit<MenuEntry, "isSoldOut"> & { restaurantId: string; categoryId: string };

export async function saveMenuItem(item: SavedItem) {
  await supabase.rpc("save_menu_item", { p_item: item }).throwOnError();
}

export async function deleteMenuItem({ id, photoUrl }: MenuEntry) {
  await supabase.from("menu_items").delete().eq("id", id).throwOnError();
  await deletePhoto(photoUrl);
}

export async function addCategory(restaurantId: string, name: string, otherIds: string[]) {
  const id = crypto.randomUUID();
  await supabase
    .from("menu_categories")
    .insert({ id, restaurant_id: restaurantId, name })
    .throwOnError();
  await orderMenu([...otherIds, id]);
}

export async function renameCategory(id: string, name: string) {
  await supabase.from("menu_categories").update({ name }).eq("id", id).throwOnError();
}

export async function deleteCategory(id: string) {
  await supabase.from("menu_categories").delete().eq("id", id).throwOnError();
}

/** Saves the order of any mix of categories and items. */
export async function orderMenu(ids: string[]) {
  await supabase.rpc("order_menu", { p_ids: ids }).throwOnError();
}

const photos = () => supabase.storage.from("menu-photos");

/** Returns the photo's public address. */
export async function uploadPhoto(restaurantId: string, photo: Blob) {
  const path = `${restaurantId}/${crypto.randomUUID()}.jpg`;
  const { error } = await photos().upload(path, photo, { cacheControl: "31536000" });
  if (error) throw error;
  return photos().getPublicUrl(path).data.publicUrl;
}

/** A photo left behind does no harm, so a failure here is ignored. */
export async function deletePhoto(url: string | null) {
  const path = url?.split("/menu-photos/")[1];
  if (path) await photos().remove([path]);
}

export type DiningTable = Awaited<ReturnType<typeof getTables>>[number];

export async function getTables(restaurantId: string) {
  const { data } = await supabase
    .from("dining_tables")
    .select("id, label, code")
    .eq("restaurant_id", restaurantId)
    .eq("is_active", true)
    .throwOnError();
  // So table 10 comes after table 9.
  return data.sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }));
}

export async function addTables(restaurantId: string, labels: string[]) {
  await supabase
    .from("dining_tables")
    .insert(labels.map((label) => ({ restaurant_id: restaurantId, label })))
    .throwOnError();
}

export async function updateTable(
  id: string,
  changes: { label?: string; code?: string; is_active?: boolean },
) {
  await supabase.from("dining_tables").update(changes).eq("id", id).throwOnError();
}
