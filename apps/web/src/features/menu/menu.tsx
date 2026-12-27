"use client";

import { formatPeso, type OrderRequestItem } from "@hain/core";
import { useEffect, useRef, useState } from "react";
import { photoUrl } from "@/components/photo-url";
import { RestaurantLogo } from "@/components/restaurant-logo";
import { tableName } from "@/components/table-name";
import { Sheet, useSheet } from "@/components/ui/sheet";
import type { MenuCategory, MenuEntry } from "@/server/services/restaurants";
import { LastOrderLink } from "../orders/last-order";
import { CartSheet } from "./cart-sheet";
import { CategoryTabs } from "./category-tabs";
import { flyToCart } from "./fly-to-cart";
import { ItemForm } from "./item-form";
import { ItemPhoto } from "./item-photo";
import { CART_HASH, priceCart, useCart } from "./use-cart";

type Props = {
  slug: string;
  restaurantName: string;
  logoPath: string | null;
  tableLabel: string;
  tableCode: string;
  categories: MenuCategory[];
  acceptsOnlinePayment: boolean;
};

export function Menu({
  slug,
  restaurantName,
  logoPath,
  tableLabel,
  tableCode,
  categories,
  acceptsOnlinePayment,
}: Props) {
  const cart = useCart(tableCode);
  const itemSheet = useSheet<{ item: MenuEntry; index?: number }>();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartButton = useRef<HTMLButtonElement>(null);

  const { lines, count, totalCentavos } = priceCart(
    categories.flatMap(({ items }) => items),
    cart.items,
  );

  // After "Change my order", the guest lands here with their order already open.
  useEffect(() => {
    if (window.location.hash !== CART_HASH) return;
    window.history.replaceState(null, "", window.location.pathname);
    setIsCartOpen(true);
  }, []);

  function editItem(index: number) {
    const id = cart.items[index]?.menuItemId;
    const item = categories.flatMap(({ items }) => items).find((entry) => entry.id === id);
    if (item) itemSheet.open({ item, index });
  }

  function saveItem(saved: OrderRequestItem, photo: HTMLElement | null) {
    itemSheet.close();
    const index = itemSheet.value?.index;
    if (index !== undefined) {
      cart.change({ items: cart.items.with(index, saved) });
      return;
    }
    cart.change({ items: [...cart.items, saved] });
    // Wait for the cart button to appear when this is the first item.
    requestAnimationFrame(() => flyToCart(photo, cartButton.current));
  }

  return (
    <div className="pb-32">
      <header className="bg-accent pt-[max(2rem,env(safe-area-inset-top))] pb-14 text-on-accent">
        <div className="mx-auto flex max-w-[30rem] items-center gap-4 px-5 md:max-w-4xl">
          {logoPath && <RestaurantLogo src={photoUrl(logoPath)} />}
          <div className="min-w-0">
            <p className="text-lg">{tableName(tableLabel)}</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight break-words">
              {restaurantName}
            </h1>
          </div>
        </div>
      </header>

      <main className="relative mx-auto -mt-7 max-w-[30rem] rounded-t-[1.75rem] bg-surface pt-2 md:max-w-4xl">
        <LastOrderLink slug={slug} />
        <CategoryTabs categories={categories} />
        {categories.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-20 px-5 pt-6">
            <h2 className="text-2xl font-semibold tracking-tight">{category.name}</h2>
            <ul className="md:grid md:grid-cols-2 md:gap-x-10">
              {category.items.map((entry, index) => (
                <li
                  key={entry.id}
                  className="animate-rise"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <button
                    type="button"
                    disabled={entry.isSoldOut}
                    onClick={() => itemSheet.open({ item: entry })}
                    className="flex h-full w-full items-center gap-4 border-b border-line py-4 text-left transition-transform duration-150 active:scale-[0.98]"
                  >
                    <span className="min-w-0 flex-1 wrap-anywhere">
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
            onClick={() => setIsCartOpen(true)}
            className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-accent px-4 text-lg font-semibold text-on-accent shadow-xl transition-transform duration-150 active:scale-[0.97]"
          >
            <span
              key={count}
              className="grid size-9 animate-bump place-items-center rounded-full bg-on-accent text-accent"
            >
              {count}
            </span>
            <span className="flex-1 text-left">View order</span>
            <span>{formatPeso(totalCentavos)}</span>
          </button>
        </div>
      )}

      <Sheet
        label={itemSheet.value?.item.name ?? "Item"}
        isOpen={itemSheet.isOpen}
        onClose={itemSheet.close}
      >
        {itemSheet.value && (
          <ItemForm
            key={itemSheet.key}
            item={itemSheet.value.item}
            chosen={cart.items[itemSheet.value.index ?? -1]}
            onSave={saveItem}
          />
        )}
      </Sheet>
      <CartSheet
        isOpen={isCartOpen && count > 0}
        onClose={() => setIsCartOpen(false)}
        onEdit={editItem}
        cart={cart}
        lines={lines}
        totalCentavos={totalCentavos}
        tableCode={tableCode}
        acceptsOnlinePayment={acceptsOnlinePayment}
      />
    </div>
  );
}
