"use client";

import type { OrderRequestItem } from "@hain/core";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { CART_HASH, returnToCart } from "@/features/menu/use-cart";
import { forgetOrder } from "./last-order";

type Props = {
  slug: string;
  orderCode: string;
  tableCode: string;
  items: OrderRequestItem[];
  wantsDiscount: boolean;
};

/** Takes back an order that isn't paid yet, so the guest can change it and send it again. */
export function ChangeOrder({ slug, orderCode, tableCode, items, wantsDiscount }: Props) {
  const router = useRouter();
  const [isTakingBack, startTakingBack] = useTransition();
  const [error, setError] = useState("");

  const takeBack = () =>
    startTakingBack(async () => {
      setError("");
      const response = await fetch(`/api/v1/orders/${orderCode}`, { method: "DELETE" }).catch(
        () => null,
      );
      if (response?.ok) {
        returnToCart(tableCode, { items, wantsDiscount });
        forgetOrder(slug);
        router.push(`/r/${slug}/t/${tableCode}${CART_HASH}`);
        return;
      }
      const result = await response?.json().catch(() => null);
      setError(result?.message ?? "That didn't work. Check your internet and try again.");
      router.refresh();
    });

  return (
    <>
      <ErrorNote>{error}</ErrorNote>
      <Button look="secondary" disabled={isTakingBack} onClick={takeBack}>
        Change my order
      </Button>
    </>
  );
}
