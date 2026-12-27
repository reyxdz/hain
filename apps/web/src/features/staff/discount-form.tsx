"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import type { StaffOrder } from "./api";

type Props = { order: StaffOrder; onApply: (quantities: Record<string, number>) => void };

export function DiscountForm({ order, onApply }: Props) {
  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(order.items.map(({ id, discounted_quantity }) => [id, discounted_quantity])),
  );
  const hasDiscount = order.discount_centavos > 0;
  const isEmpty = Object.values(quantities).every((quantity) => quantity === 0);

  return (
    <div className="p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">Senior or PWD discount</h2>
      <p className="mt-1 text-lg text-soft">
        Check the ID first. Then choose only what that person will eat or drink.
      </p>
      <ul className="my-4">
        {order.items.map(({ id, name, quantity }) => (
          <li key={id} className="flex min-h-20 items-center gap-4 border-b border-line text-lg">
            <span className="min-w-0 flex-1 wrap-anywhere">
              <span className="font-semibold">{name}</span>
              <span className="block text-soft">{quantity} ordered</span>
            </span>
            <Stepper
              label={`How many ${name} for the ID holder`}
              value={quantities[id] ?? 0}
              min={0}
              max={quantity}
              onChange={(value) => setQuantities({ ...quantities, [id]: value })}
            />
          </li>
        ))}
      </ul>
      <Button disabled={isEmpty && !hasDiscount} onClick={() => onApply(quantities)}>
        {isEmpty && hasDiscount ? "Remove discount" : "Apply discount"}
      </Button>
    </div>
  );
}
