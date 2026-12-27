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
  onEdit: (index: number) => void;
  cart: Cart;
  lines: CartLine[];
  totalCentavos: number;
  tableCode: string;
  acceptsOnlinePayment: boolean;
};

export function CartSheet({
  isOpen,
  onClose,
  onEdit,
  cart,
  lines,
  totalCentavos,
  tableCode,
  acceptsOnlinePayment,
}: Props) {
  const router = useRouter();
  const [isSending, startSending] = useTransition();
  const [failure, setFailure] = useState({ message: "", checkoutKey: "" });
  const { items, wantsDiscount, checkoutKey } = cart;
  const canPayOnline = acceptsOnlinePayment && !wantsDiscount && totalCentavos > 0;
  const canSend = lines.every(({ problem }) => !problem);

  function setQuantity(index: number, quantity: number) {
    cart.change({
      items:
        quantity === 0
          ? items.toSpliced(index, 1)
          : items.map((item, i) => (i === index ? { ...item, quantity } : item)),
    });
  }

  function send(paymentMethod: OrderRequest["paymentMethod"]) {
    const order: OrderRequest = { tableCode, checkoutKey, paymentMethod, wantsDiscount, items };
    startSending(async () => {
      setFailure({ message: "", checkoutKey });
      const response = await fetch("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify(order),
      }).catch(() => null);
      const result = await response?.json().catch(() => null);
      if (response?.ok) {
        // Together, so the empty menu never flashes before the order page.
        startSending(() => {
          cart.clear();
          router.push(result.nextPath);
        });
        return;
      }
      setFailure({
        message:
          result?.message ?? "We couldn't send your order. Check your internet and try again.",
        checkoutKey,
      });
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
              {priced ? (
                <button
                  type="button"
                  onClick={() => onEdit(index)}
                  className="min-w-0 flex-1 text-left wrap-anywhere"
                >
                  <span className="block text-lg font-semibold">{priced.name}</span>
                  <span className="block text-soft">
                    {[...priced.options.map(({ name }) => name), item.note]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <span className="mt-1 flex gap-4">
                    {formatPeso(totalCentavos)}
                    <span className="font-semibold underline underline-offset-4">Change</span>
                  </span>
                </button>
              ) : (
                <p className="min-w-0 flex-1 font-semibold text-red-700">{problem}</p>
              )}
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
            onChange={(event) => cart.change({ wantsDiscount: event.target.checked })}
            className="size-6 shrink-0 accent-accent"
          />
          <span>
            <span className="block font-semibold">Senior or PWD discount</span>
            <span className="block text-soft">Show the ID and pay at the cashier</span>
          </span>
        </label>

        <div className="grid gap-3">
          <ErrorNote>
            {canSend && failure.checkoutKey === checkoutKey ? failure.message : ""}
          </ErrorNote>
          {canPayOnline && (
            <Button disabled={isSending || !canSend} onClick={() => send("online")}>
              {isSending ? "Sending…" : "Pay online"}
            </Button>
          )}
          <Button
            look={canPayOnline ? "secondary" : "primary"}
            disabled={isSending || !canSend}
            onClick={() => send("cash")}
          >
            {isSending && !canPayOnline ? "Sending…" : "Pay at the cashier"}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
