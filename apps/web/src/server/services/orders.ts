import "server-only";
import { OrderError, type OrderRequest, priceOrder } from "@hain/core";
import { db } from "../db";
import type { Tables } from "../db.types";
import { acceptsOnlinePayment, paymentPath } from "../payments";
import { getMenu, getTable } from "./restaurants";

/** Prices and saves an order, then returns the page the guest should see next. */
export async function placeOrder(request: OrderRequest) {
  const table = await getTable(request.tableCode);
  if (!table) throw new OrderError("This table's QR code has changed. Please scan it again.");
  if (request.paymentMethod === "online" && !acceptsOnlinePayment) {
    throw new OrderError("Online payment is not available. Please pay with cash.");
  }

  const menu = await getMenu(table.restaurant.id);
  const { lines, totalCentavos } = priceOrder(
    menu.flatMap(({ items }) => items),
    request.items,
  );
  const { data: order, error } = await db.rpc("place_order", {
    p_restaurant_id: table.restaurant.id,
    p_table_id: table.id,
    p_checkout_key: request.checkoutKey,
    p_payment_method: request.paymentMethod,
    p_wants_discount: request.wantsDiscount,
    p_total_centavos: totalCentavos,
    p_lines: lines,
  });
  if (error?.code === "HN001") {
    throw new OrderError("This table has too many unpaid orders. Please ask our staff for help.");
  }
  if (error) throw error;

  const orderPath = `/r/${table.restaurant.slug}/orders/${order.code}`;
  return request.paymentMethod === "online" ? paymentPath(orderPath) : orderPath;
}

export async function getOrder(restaurantId: string, code: string) {
  const { data } = await db
    .from("orders")
    .select(
      `id, number, status, table_label, payment_method, wants_discount, total_centavos,
       discount_centavos, refund_needed, paid_at,
       table:dining_tables(code), items:order_items(id, menu_item_id, name, quantity, note, options, unit_price_centavos)`,
    )
    .eq("restaurant_id", restaurantId)
    .eq("code", code)
    .maybeSingle()
    .throwOnError();
  return data;
}

/** Changes whenever the guest's order page would look different. */
export const orderVersion = (
  order: Pick<Tables<"orders">, "status" | "total_centavos" | "refund_needed">,
) => [order.status, order.total_centavos, order.refund_needed].join();

export async function getOrderVersion(code: string) {
  const { data } = await db
    .from("orders")
    .select("status, total_centavos, refund_needed")
    .eq("code", code)
    .maybeSingle()
    .throwOnError();
  return data && orderVersion(data);
}

/** Returns whether it was cancelled. The database refuses once the order is paid. */
export async function cancelUnpaidOrder(code: string) {
  const { data: order } = await db.from("orders").select("id").eq("code", code).maybeSingle();
  if (!order) return false;
  const { error } = await db.rpc("set_order_status", {
    p_order_id: order.id,
    p_status: "cancelled",
  });
  if (error && error.code !== "HN002") throw error;
  return !error;
}

export async function confirmPayment(orderId: string) {
  await db.rpc("set_order_status", { p_order_id: orderId, p_status: "in_kitchen" }).throwOnError();
}
