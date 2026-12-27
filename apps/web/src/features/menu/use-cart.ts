import { type MenuItem, OrderError, type OrderRequestItem, priceOrder } from "@hain/core";
import { useEffect, useState } from "react";
import { readSaved, save } from "@/components/saved";

type StoredCart = {
  items: OrderRequestItem[];
  /** Sending the same checkout twice makes one order. Changing the cart makes a new checkout. */
  checkoutKey: string;
};

export type Cart = ReturnType<typeof useCart>;

/** The guest's order so far. It survives a refresh, and is separate for each table. */
export function useCart(tableCode: string) {
  const storageKey = `cart:${tableCode}`;
  const [cart, setCart] = useState<StoredCart>({ items: [], checkoutKey: "" });

  useEffect(() => {
    const saved = readSaved<StoredCart>("sessionStorage", storageKey);
    if (saved) setCart(saved);
  }, [storageKey]);

  function setItems(items: OrderRequestItem[]) {
    const next = { items, checkoutKey: crypto.randomUUID() };
    save("sessionStorage", storageKey, next);
    setCart(next);
  }

  return { ...cart, setItems };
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
