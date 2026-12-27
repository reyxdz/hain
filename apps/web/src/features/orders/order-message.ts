import { formatPeso } from "@hain/core";
import { tableName } from "@/components/table-name";
import type { Tables } from "@/server/db.types";

type Order = Pick<
  Tables<"orders">,
  | "number"
  | "status"
  | "payment_method"
  | "wants_discount"
  | "total_centavos"
  | "discount_centavos"
  | "refund_needed"
  | "table_label"
  | "paid_at"
>;

/** What the guest sees at each step, and what to do next. */
export function orderMessage(order: Order, handover: Tables<"restaurants">["handover"]) {
  const total = formatPeso(order.total_centavos);
  switch (order.status) {
    case "awaiting_payment":
      if (order.payment_method === "online") {
        return {
          title: "Pay to send your order",
          detail:
            "The kitchen starts once you've paid. You can also show this number to the cashier.",
        };
      }
      return {
        title: "Pay at the cashier",
        detail:
          order.wants_discount && order.discount_centavos === 0
            ? "Show this number and your senior or PWD ID. The cashier will take off your discount."
            : `Show this number and pay ${total}. The kitchen starts once you've paid.`,
      };
    case "in_kitchen":
      return {
        title: "We're making your order",
        detail:
          handover === "table"
            ? `Sit back. We'll bring it to ${tableName(order.table_label, "table")}.`
            : "Sit back. We'll tell you here when to pick it up.",
      };
    case "ready":
      return handover === "table"
        ? { title: "On its way", detail: `Coming to ${tableName(order.table_label, "table")} now.` }
        : { title: "Ready to pick up", detail: "Show this number at the counter." };
    case "done":
      return {
        title: "Enjoy your meal",
        detail: "Want something else? You can order again anytime.",
      };
    case "cancelled":
      return {
        title: "This order was cancelled",
        detail: order.refund_needed
          ? `The restaurant will refund your ${total}. Please talk to our staff.`
          : order.paid_at
            ? `Your ${total} was returned. You can order again below.`
            : "It wasn't paid, so nothing was charged. You can order again below.",
      };
  }
}
