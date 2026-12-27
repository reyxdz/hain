"use client";

import { formatPeso, type OrderRequestItem } from "@hain/core";
import { useRef, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import type { MenuCategory, MenuEntry } from "@/server/services/restaurants";
import { CartSheet } from "./cart-sheet";
import { CategoryTabs } from "./category-tabs";
import { flyToCart } from "./fly-to-cart";
import { ItemForm } from "./item-form";
import { ItemPhoto } from "./item-photo";
import { priceCart, useCart } from "./use-cart";

type Props = {
  restaurantName: string;
  tableLabel: string;
  tableCode: string;
  categories: MenuCategory[];
  acceptsOnlinePayment: boolean;
};

export function Menu({
  restaurantName,
  tableLabel,
  tableCode,
  categories,
  acceptsOnlinePayment,
}: Props) {
  const cart = useCart(tableCode);
  const [openSheet, setOpenSheet] = useState<"item" | "cart" | null>(null);
  // Kept after closing, so the sheet is not empty while it slides away.
  const [item, setItem] = useState<MenuEntry | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const cartButton = useRef<HTMLButtonElement>(null);

  const { lines, count, totalCentavos } = priceCart(
    categories.flatMap(({ items }) => items),
    cart.items,
  );

  function chooseItem(entry: MenuEntry) {
    setItem(entry);
    setOpenCount(openCount + 1);
    setOpenSheet("item");
  }

  function addItem(added: OrderRequestItem, photo: HTMLElement | null) {
    cart.setItems([...cart.items, added]);
    setOpenSheet(null);
    // Wait for the cart button to appear when this is the first item.
    requestAnimationFrame(() => flyToCart(photo, cartButton.current));
  }

  return (
    <div className="mx-auto max-w-[30rem] pb-32">
      <header className="bg-accent px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-14 text-on-accent">
        <p className="text-lg">Table {tableLabel}</p>
        <h1 className="mt-1 text-4xl font-semibold tracking-tight">{restaurantName}</h1>
      </header>

      <main className="relative -mt-7 rounded-t-[1.75rem] bg-white pt-2">
        <CategoryTabs categories={categories} />
        {categories.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-20 px-5 pt-6">
            <h2 className="text-2xl font-semibold tracking-tight">{category.name}</h2>
            <ul>
              {category.items.map((entry, index) => (
                <li
                  key={entry.id}
                  className="animate-rise"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <button
                    type="button"
                    disabled={entry.isSoldOut}
                    onClick={() => chooseItem(entry)}
                    className="flex w-full items-center gap-4 border-b border-line py-4 text-left transition-transform duration-150 active:scale-[0.98]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold">{entry.name}</span>
                      <span className="mt-0.5 block text-soft">{entry.description}</span>
                      <span className="mt-2 block font-semibold">
                        {entry.isSoldOut ? "Sold out" : formatPeso(entry.priceCentavos)}
                      </span>
                    </span>
                    {entry.photoUrl && (
                      <ItemPhoto
                        src={entry.photoUrl}
                        className={`size-28 rounded-2xl ${entry.isSoldOut ? "opacity-40 grayscale" : ""}`}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 mx-auto max-w-[30rem] animate-rise p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            ref={cartButton}
            type="button"
            onClick={() => setOpenSheet("cart")}
            className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-accent px-4 text-lg font-semibold text-on-accent shadow-xl transition-transform duration-150 active:scale-[0.97]"
          >
            <span
              key={count}
              className="grid size-9 animate-bump place-items-center rounded-full bg-on-accent text-accent tabular-nums"
            >
              {count}
            </span>
            <span className="flex-1 text-left">View order</span>
            <span className="tabular-nums">{formatPeso(totalCentavos)}</span>
          </button>
        </div>
      )}

      <Sheet
        label={item?.name ?? "Item"}
        isOpen={openSheet === "item"}
        onClose={() => setOpenSheet(null)}
      >
        {item && <ItemForm key={openCount} item={item} onAdd={addItem} />}
      </Sheet>
      <CartSheet
        isOpen={openSheet === "cart" && count > 0}
        onClose={() => setOpenSheet(null)}
        cart={cart}
        lines={lines}
        totalCentavos={totalCentavos}
        tableCode={tableCode}
        acceptsOnlinePayment={acceptsOnlinePayment}
      />
    </div>
  );
}
