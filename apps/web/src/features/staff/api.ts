import { createClient } from "@supabase/supabase-js";
import type { Database, Enums } from "@/server/db.types";

/** Signed in as a staff member, so Row Level Security decides what each person can see and do. */
export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  // Fail fast, so staff find out right away when the internet is down.
  { db: { timeout: 8000, retry: false } },
);

export type Membership = NonNullable<Awaited<ReturnType<typeof getMembership>>>;

export async function getMembership(userId: string) {
  const { data } = await supabase
    .from("memberships")
    .select(
      "role, restaurant:restaurants!inner(id, slug, name, main_color, second_color, logo_path, cover_path, handover, is_vat_registered)",
    )
    .eq("user_id", userId)
    .maybeSingle()
    .throwOnError();
  return data;
}

export type StaffOrder = Awaited<ReturnType<typeof getOpenOrders>>[number];

/** Everything staff still have to act on, oldest first. */
export async function getOpenOrders(restaurantId: string) {
  const { data } = await supabase
    .from("orders")
    .select(
      `id, number, status, table_label, payment_method, wants_discount, total_centavos,
       discount_centavos, refund_needed, created_at, paid_at,
       items:order_items(id, name, quantity, note, options, unit_price_centavos, discounted_quantity)`,
    )
    .eq("restaurant_id", restaurantId)
    .or("status.in.(awaiting_payment,in_kitchen,ready),refund_needed.eq.true")
    .order("created_at")
    .throwOnError();
  return data;
}

/** Calls back whenever one of the restaurant's orders changes. Returns a way to stop. */
export function watchOrders(restaurantId: string, onChange: () => void) {
  const channel = supabase
    .channel(`orders:${restaurantId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurantId}` },
      onChange,
    )
    .subscribe();
  return () => supabase.removeChannel(channel);
}

export async function setOrderStatus(orderId: string, status: Enums<"order_status">) {
  await supabase.rpc("set_order_status", { p_order_id: orderId, p_status: status }).throwOnError();
}

export async function applyDiscount(orderId: string, quantities: Record<string, number>) {
  await supabase
    .rpc("apply_discount", { p_order_id: orderId, p_quantities: quantities })
    .throwOnError();
}

export async function confirmRefund(orderId: string) {
  await supabase.rpc("confirm_refund", { p_order_id: orderId }).throwOnError();
}

export async function getMenuItems(restaurantId: string) {
  const { data } = await supabase
    .from("menu_items")
    .select("id, name, is_sold_out")
    .eq("restaurant_id", restaurantId)
    .order("name")
    .throwOnError();
  return data;
}

export async function setSoldOut(menuItemId: string, isSoldOut: boolean) {
  await supabase
    .rpc("set_sold_out", { p_menu_item_id: menuItemId, p_is_sold_out: isSoldOut })
    .throwOnError();
}
