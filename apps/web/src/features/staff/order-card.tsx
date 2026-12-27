import { type ReactNode, ViewTransition } from "react";
import { orderNumber } from "@/components/order-number";
import type { StaffOrder } from "./api";

type Props = { order: StaffOrder; aside: ReactNode; children: ReactNode };

export function OrderCard({ order, aside, children }: Props) {
  return (
    <ViewTransition>
      <li className="grid gap-5 rounded-3xl bg-surface p-5">
        <div className="flex items-start justify-between gap-4">
          <p>
            <span className="block text-5xl font-semibold tracking-tighter tabular-nums">
              {orderNumber(order.number)}
            </span>
            <span className="text-lg text-soft">Table {order.table_label}</span>
          </p>
          <div className="text-right text-lg">{aside}</div>
        </div>
        {children}
      </li>
    </ViewTransition>
  );
}
