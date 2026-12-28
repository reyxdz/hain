import { photoUrl } from "@/components/photo-url";
import { supabase } from "@/features/staff/api";
import type { TablesUpdate } from "@/server/db.types";
import type { MenuEntry } from "@/server/services/restaurants";
import { queryMenu } from "../menu/query-menu";

/** Carries a message that already tells the owner what to do. */
export class SaveError extends Error {}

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

const photos = () => supabase.storage.from("photos");

async function upload(path: string, file: Blob) {
  const { error } = await photos().upload(path, file, { cacheControl: "31536000" });
  if (error) throw error;
  return path;
}

/** Returns the photo's public address. */
export const uploadPhoto = async (restaurantId: string, photo: Blob) =>
  photoUrl(await upload(`${restaurantId}/${crypto.randomUUID()}.jpg`, photo));

/** These two return the file's place in the photo storage. */
export const uploadLogo = (restaurantId: string, logo: Blob) =>
  upload(`${restaurantId}/${crypto.randomUUID()}.png`, logo);
export const uploadCover = (restaurantId: string, cover: Blob) =>
  upload(`${restaurantId}/${crypto.randomUUID()}.jpg`, cover);

/** A photo left behind does no harm, so a failure here is ignored. */
export async function deletePhoto(url: string | null) {
  await deleteFile(url?.split("/photos/")[1]);
}

export async function deleteFile(path: string | null | undefined) {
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
  const { error } = await supabase.from("dining_tables").update(changes).eq("id", id);
  if (error?.code === "23505") {
    throw new SaveError("Another table already has that name. Please choose a different one.");
  }
  if (error) throw error;
}

export async function saveSettings(restaurantId: string, changes: TablesUpdate<"restaurants">) {
  await supabase.from("restaurants").update(changes).eq("id", restaurantId).throwOnError();
}

export type StaffLogin = Awaited<ReturnType<typeof getLogins>>[number];

export async function getLogins(restaurantId: string) {
  const { data } = await supabase
    .rpc("list_staff", { p_restaurant_id: restaurantId })
    .throwOnError();
  return data;
}

/** Logins can only be changed by our server, which checks that this person is the owner. */
async function callStaffApi(method: string, path: string, body?: object) {
  const { data } = await supabase.auth.getSession();
  const response = await fetch(`/api/v1/staff${path}`, {
    method,
    headers: {
      authorization: `Bearer ${data.session?.access_token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (response.ok) return;
  const { message } = await response.json();
  throw new SaveError(message);
}

export const addLogin = (login: { email: string; password: string; role: "cashier" | "kitchen" }) =>
  callStaffApi("POST", "", login);
export const changePassword = (userId: string, password: string) =>
  callStaffApi("PATCH", `/${userId}`, { password });
export const removeLogin = (userId: string) => callStaffApi("DELETE", `/${userId}`);
