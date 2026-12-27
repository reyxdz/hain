import { type MenuItem, OrderError, type OrderRequestItem, priceOrder } from "@hain/core";
import { useEffect, useState } from "react";
import { readSaved, save } from "@/components/saved";

type Choices = { items: OrderRequestItem[]; wantsDiscount: boolean };
/** Sending the same checkout twice makes one order. Any change makes a new checkout. */
type StoredCart = Choices & { checkoutKey: string };

export type Cart = ReturnType<typeof useCart>;

/** Added to a table's address to open the cart right away. */
export const CART_HASH = "#order";

const emptyCart: StoredCart = { items: [], wantsDiscount: false, checkoutKey: "" };
const storageKey = (tableCode: string) => `cart:${tableCode}`;

function saveCart(tableCode: string, choices: Choices) {
  const cart: StoredCart = { ...choices, checkoutKey: crypto.randomUUID() };
  save("sessionStorage", storageKey(tableCode), cart);
  return cart;
}

/** Puts a sent order back in the cart, on top of anything already chosen. */
export function returnToCart(tableCode: string, { items, wantsDiscount }: Choices) {
  const current = readSaved<StoredCart>("sessionStorage", storageKey(tableCode)) ?? emptyCart;
  saveCart(tableCode, { items: [...items, ...current.items], wantsDiscount });
}

/** The guest's order so far. It survives a refresh, and is separate for each table. */
export function useCart(tableCode: string) {
  const [cart, setCart] = useState(emptyCart);

  useEffect(() => {
    setCart(readSaved<StoredCart>("sessionStorage", storageKey(tableCode)) ?? emptyCart);
  }, [tableCode]);

  const change = (changes: Partial<Choices>) =>
    setCart(saveCart(tableCode, { ...cart, ...changes }));

  return { ...cart, change, clear: () => change(emptyCart) };
}

export type CartLine = ReturnType<typeof priceCart>["lines"][number];

/** Prices each line on its own, so one sold-out item does not hide the rest. */
export function priceCart(menu: MenuItem[], items: OrderRequestItem[]) {
  const lines = items.map((item) => {
    try {
      const { lines, totalCentavos } = priceOrder(menu, [item]);
      return { item, priced: lines[0], totalCentavos, problem: "" };
    } catch (error) {
      if (!(error instanceof OrderError)) throw error;
      return { item, priced: undefined, totalCentavos: 0, problem: error.message };
    }
  });
  return {
    lines,
    count: items.reduce((sum, { quantity }) => sum + quantity, 0),
    totalCentavos: lines.reduce((sum, line) => sum + line.totalCentavos, 0),
  };
}
