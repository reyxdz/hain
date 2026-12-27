"use client";

import { formatPeso, type OrderRequest } from "@hain/core";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Sheet } from "@/components/ui/sheet";
import { Stepper } from "@/components/ui/stepper";
import type { Cart, CartLine } from "./use-cart";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  cart: Cart;
  lines: CartLine[];
  totalCentavos: number;
  tableCode: string;
  acceptsOnlinePayment: boolean;
};

export function CartSheet({
  isOpen,
  onClose,
  cart,
  lines,
  totalCentavos,
  tableCode,
  acceptsOnlinePayment,
}: Props) {
  const router = useRouter();
  const [isSending, startSending] = useTransition();
  const [wantsDiscount, setWantsDiscount] = useState(false);
  const [error, setError] = useState("");
  const canPayOnline = acceptsOnlinePayment && !wantsDiscount && totalCentavos > 0;
  const hasProblem = lines.some(({ problem }) => problem);

  function setQuantity(index: number, quantity: number) {
    setError("");
    cart.setItems(
      quantity === 0
        ? cart.items.toSpliced(index, 1)
        : cart.items.map((item, i) => (i === index ? { ...item, quantity } : item)),
    );
  }

  function send(paymentMethod: OrderRequest["paymentMethod"]) {
    const { items, checkoutKey } = cart;
    const order: OrderRequest = { tableCode, checkoutKey, paymentMethod, wantsDiscount, items };
    startSending(async () => {
      setError("");
      const response = await fetch("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify(order),
      }).catch(() => null);
      const result = await response?.json().catch(() => null);
      if (response?.ok) {
        // Together, so the empty menu never flashes before the order page.
        startSending(() => {
          cart.setItems([]);
          router.push(result.nextPath);
        });
        return;
      }
      setError(
        result?.message ?? "We couldn't send your order. Check your internet and try again.",
      );
      // Shows items that sold out while the guest was choosing.
      router.refresh();
    });
  }

  return (
    <Sheet label="Your order" isOpen={isOpen} onClose={onClose}>
      <div className="px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <h2 className="text-3xl font-semibold tracking-tight">Your order</h2>
        <ul className="mt-3">
          {lines.map(({ item, priced, totalCentavos, problem }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the same item can be in the cart twice.
            <li key={index} className="flex items-center gap-4 border-b border-line py-4">
              <div className="min-w-0 flex-1 wrap-anywhere">
                {priced ? (
                  <>
                    <p className="text-lg font-semibold">{priced.name}</p>
                    <p className="text-soft">
                      {[...priced.options.map(({ name }) => name), item.note]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="mt-1">{formatPeso(totalCentavos)}</p>
                  </>
                ) : (
                  <p className="font-semibold text-red-700">{problem}</p>
                )}
              </div>
              {priced ? (
                <Stepper
                  label={`Quantity of ${priced.name}`}
                  value={item.quantity}
                  min={0}
                  onChange={(quantity) => setQuantity(index, quantity)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setQuantity(index, 0)}
                  className="min-h-11 rounded-full bg-ground px-5 font-semibold"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        <p className="flex justify-between py-5 text-2xl font-semibold">
          Total <span>{formatPeso(totalCentavos)}</span>
        </p>

        <label className="mb-4 flex items-center gap-3 rounded-2xl bg-ground p-4">
          <input
            type="checkbox"
            checked={wantsDiscount}
            onChange={(event) => setWantsDiscount(event.target.checked)}
            className="size-6 shrink-0 accent-accent"
          />
          <span>
            <span className="block font-semibold">Senior or PWD discount</span>
            <span className="block text-soft">Show the ID and pay at the cashier</span>
          </span>
        </label>

        <div className="grid gap-3">
          <ErrorNote>{hasProblem ? "" : error}</ErrorNote>
          {canPayOnline && (
            <Button disabled={isSending || hasProblem} onClick={() => send("online")}>
              {isSending ? "Sending…" : "Pay online"}
            </Button>
          )}
          <Button
            look={canPayOnline ? "secondary" : "primary"}
            disabled={isSending || hasProblem}
            onClick={() => send("cash")}
          >
            {isSending && !canPayOnline ? "Sending…" : "Pay at the cashier"}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
