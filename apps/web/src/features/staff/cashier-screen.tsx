"use client";

import { formatPeso } from "@hain/core";
import { orderNumber } from "@/components/order-number";
import { Button } from "@/components/ui/button";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { applyDiscount, confirmRefund, type StaffOrder, setOrderStatus } from "./api";
import { DiscountForm } from "./discount-form";
import { OrderCard } from "./order-card";
import { OrderItems } from "./order-items";
import { useStaff } from "./staff-gate";
import { OrderSection, StaffShell } from "./staff-shell";
import { useOrders } from "./use-orders";

const total = ({ total_centavos }: StaffOrder) => (
  <span className="text-3xl font-semibold tabular-nums">{formatPeso(total_centavos)}</span>
);

export function CashierScreen() {
  const { restaurant } = useStaff();
  const { orders = [], problem, busyId, act } = useOrders(restaurant.id);
  const discount = useSheet<StaffOrder>();
  const cancel = useSheet<StaffOrder>();

  const unpaid = orders.filter(({ status }) => status === "awaiting_payment");
  const cash = unpaid.filter(({ payment_method }) => payment_method === "cash");
  const online = unpaid.filter(({ payment_method }) => payment_method === "online");
  const paid = orders.filter(({ status }) => status === "in_kitchen");
  const refunds = orders.filter(({ refund_needed }) => refund_needed);

  const unpaidCard = (order: StaffOrder) => {
    const mustCheckId = order.wants_discount && order.discount_centavos === 0;
    const markPaid = () => act(order.id, () => setOrderStatus(order.id, "in_kitchen"));
    return (
      <OrderCard key={order.id} order={order} aside={total(order)}>
        <OrderItems items={order.items} />
        {order.discount_centavos > 0 && (
          <p className="text-lg text-soft">
            Discount taken off: {formatPeso(order.discount_centavos)}
          </p>
        )}
        <div className="grid gap-2">
          {mustCheckId ? (
            <Button disabled={busyId === order.id} onClick={() => discount.open(order)}>
              Check senior or PWD ID
            </Button>
          ) : (
            <Button disabled={busyId === order.id} onClick={markPaid}>
              Mark as paid
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            {mustCheckId ? (
              <Button look="secondary" disabled={busyId === order.id} onClick={markPaid}>
                Paid full price
              </Button>
            ) : (
              <Button
                look="secondary"
                disabled={busyId === order.id}
                onClick={() => discount.open(order)}
              >
                Discount
              </Button>
            )}
            <Button
              look="secondary"
              disabled={busyId === order.id}
              onClick={() => cancel.open(order)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </OrderCard>
    );
  };

  return (
    <StaffShell problem={problem}>
      <OrderSection title="Money to give back" count={refunds.length}>
        {refunds.map((order) => (
          <OrderCard key={order.id} order={order} aside={total(order)}>
            <p className="text-lg">
              {order.payment_method === "cash"
                ? "The guest paid in cash. Give it back at the table."
                : "The guest paid online. Refund it in your payment account."}
            </p>
            <Button
              disabled={busyId === order.id}
              onClick={() => act(order.id, () => confirmRefund(order.id))}
            >
              Money returned
            </Button>
          </OrderCard>
        ))}
      </OrderSection>
      <OrderSection title="Waiting to pay" count={cash.length} empty="No one is waiting to pay.">
        {cash.map(unpaidCard)}
      </OrderSection>
      <OrderSection title="Paying on their phone" count={online.length}>
        {online.map(unpaidCard)}
      </OrderSection>
      <OrderSection title="In the kitchen" count={paid.length}>
        {paid.map((order) => (
          <OrderCard key={order.id} order={order} aside={total(order)}>
            <OrderItems items={order.items} />
            <Button
              look="secondary"
              disabled={busyId === order.id}
              onClick={() => cancel.open(order)}
            >
              Cancel
            </Button>
          </OrderCard>
        ))}
      </OrderSection>

      <Sheet label="Discount" isOpen={discount.isOpen} onClose={discount.close}>
        {discount.value && (
          <DiscountForm
            key={discount.key}
            order={discount.value}
            onApply={(quantities) => {
              const { id } = discount.value as StaffOrder;
              discount.close();
              act(id, () => applyDiscount(id, quantities));
            }}
          />
        )}
      </Sheet>
      <Sheet label="Cancel order" isOpen={cancel.isOpen} onClose={cancel.close}>
        {cancel.value && (
          <CancelForm
            order={cancel.value}
            onKeep={cancel.close}
            onCancel={() => {
              const { id } = cancel.value as StaffOrder;
              cancel.close();
              act(id, () => setOrderStatus(id, "cancelled"));
            }}
          />
        )}
      </Sheet>
    </StaffShell>
  );
}

type CancelProps = { order: StaffOrder; onKeep: () => void; onCancel: () => void };

function CancelForm({ order, onKeep, onCancel }: CancelProps) {
  const isPaid = order.status !== "awaiting_payment";
  return (
    <div className="grid gap-3 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">
        Cancel order {orderNumber(order.number)}?
      </h2>
      <p className="mb-3 text-lg text-soft">
        {isPaid
          ? `It's already paid. You'll need to give back ${formatPeso(order.total_centavos)}.`
          : "It hasn't been paid, so there's nothing to give back."}
      </p>
      <Button onClick={onCancel}>Yes, cancel it</Button>
      <Button look="secondary" onClick={onKeep}>
        Keep the order
      </Button>
    </div>
  );
}
