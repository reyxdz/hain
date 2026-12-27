import type { OrderRequestItem } from "./schemas.ts";

export type MenuItem = {
  id: string;
  name: string;
  priceCentavos: number;
  isSoldOut: boolean;
  optionGroups: {
    name: string;
    minChoices: number;
    maxChoices: number;
    options: { id: string; name: string; priceCentavos: number }[];
  }[];
};

/** A problem the guest can fix. The message is shown to them as is. */
export class OrderError extends Error {}

/** ₱100,000. Above this, it is a mistake or a prank. */
const MAX_TOTAL_CENTAVOS = 10_000_000;

/** Prices an order from the restaurant's own menu, and copies the names and prices used. */
export function priceOrder(menu: MenuItem[], items: OrderRequestItem[]) {
  const lines = items.map((item) => priceLine(menu, item));
  const totalCentavos = lines.reduce(
    (sum, line) => sum + line.unitPriceCentavos * line.quantity,
    0,
  );
  if (totalCentavos > MAX_TOTAL_CENTAVOS) {
    throw new OrderError("This order is too big to send from a phone. Please ask our staff.");
  }
  return { lines, totalCentavos };
}

function priceLine(menu: MenuItem[], { menuItemId, optionIds, quantity, note }: OrderRequestItem) {
  const item = menu.find(({ id }) => id === menuItemId);
  if (!item) throw new OrderError("An item is no longer on the menu. Please remove it.");
  if (item.isSoldOut) throw new OrderError(`${item.name} just sold out. Please remove it.`);

  const options = item.optionGroups.flatMap((group) => {
    const chosen = group.options.filter(({ id }) => optionIds.includes(id));
    if (chosen.length < group.minChoices || chosen.length > group.maxChoices) {
      throw new OrderError(`Please check your ${group.name} choice for ${item.name}.`);
    }
    return chosen.map(({ id, name, priceCentavos }) => ({ id, name, priceCentavos }));
  });
  // Also catches duplicates and options that belong to another item.
  if (options.length !== optionIds.length) {
    throw new OrderError(`Please choose the options for ${item.name} again.`);
  }

  const unitPriceCentavos = options.reduce((sum, o) => sum + o.priceCentavos, item.priceCentavos);
  return { menuItemId, name: item.name, quantity, note, options, unitPriceCentavos };
}
