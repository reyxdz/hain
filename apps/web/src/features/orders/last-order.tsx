"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { orderNumber } from "@/components/order-number";
import { readSaved, save } from "@/components/saved";

type Saved = { path: string; number: number; time: number };

const HOURS = 3;
const key = (slug: string) => `order:${slug}`;

export const forgetOrder = (slug: string) => save("localStorage", key(slug), null);

type Props = { slug: string; path: string; number: number; isFinal: boolean };

/** Keeps the way back to an order that is still being made, even after scanning again. */
export function RememberOrder({ slug, path, number, isFinal }: Props) {
  useEffect(() => {
    const order: Saved = { path, number, time: Date.now() };
    if (!isFinal) save("localStorage", key(slug), order);
    else if (readSaved<Saved>("localStorage", key(slug))?.path === path) forgetOrder(slug);
  }, [slug, path, number, isFinal]);
  return null;
}

export function LastOrderLink({ slug }: { slug: string }) {
  const [order, setOrder] = useState<Saved>();

  useEffect(() => {
    const saved = readSaved<Saved>("localStorage", key(slug));
    if (saved && Date.now() - saved.time < HOURS * 3_600_000) setOrder(saved);
  }, [slug]);

  if (!order) return null;
  return (
    <Link
      href={order.path}
      className="mx-5 mt-3 flex min-h-14 animate-rise items-center justify-between rounded-2xl bg-ground px-4 text-lg font-semibold"
    >
      Order {orderNumber(order.number)}
      <span className="font-normal text-soft">See status</span>
    </Link>
  );
}
