"use client";

import { darkTheme } from "@hain/core";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { setOrderStatus } from "./api";
import { OrderCard } from "./order-card";
import { OrderItems } from "./order-items";
import { useStaff } from "./staff-gate";
import { OrderSection, StaffShell } from "./staff-shell";
import { useChime } from "./use-chime";
import { useOrders } from "./use-orders";

export function KitchenScreen() {
  const { restaurant } = useStaff();
  const { orders, isLoading, problem, isBusy, act } = useOrders(restaurant.id);
  const { chime, isMuted } = useChime();
  const seenIds = useRef<Set<string>>(null);
  useScreenAwake();

  const paid = (orders ?? []).toSorted((a, b) =>
    String(a.paid_at).localeCompare(String(b.paid_at)),
  );
  const toCook = paid.filter(({ status }) => status === "in_kitchen");
  const ready = paid.filter(({ status }) => status === "ready");

  useEffect(() => {
    if (!orders) return;
    const ids = orders.filter(({ paid_at }) => paid_at).map(({ id }) => id);
    if (seenIds.current && ids.some((id) => !seenIds.current?.has(id))) chime();
    seenIds.current = new Set(ids);
  }, [orders, chime]);

  return (
    <div
      data-theme="dark"
      style={darkTheme({ main: restaurant.main_color, second: restaurant.second_color })}
    >
      <StaffShell problem={problem} isLoading={isLoading}>
        {isMuted && (
          <p className="mb-5 rounded-3xl bg-accent p-5 text-center text-xl font-semibold text-on-accent">
            Tap anywhere to turn on the sound for new orders
          </p>
        )}
        <OrderSection
          title="To cook"
          count={toCook.length}
          empty="All caught up. New orders will show here."
        >
          {toCook.map((order) => (
            <OrderCard key={order.id} order={order} aside={<Waiting since={order.paid_at} />}>
              <OrderItems items={order.items} />
              <Button
                disabled={isBusy(order.id)}
                onClick={() => act(order.id, () => setOrderStatus(order.id, "ready"))}
              >
                Ready
              </Button>
            </OrderCard>
          ))}
        </OrderSection>
        <OrderSection
          title={restaurant.handover === "table" ? "Ready to serve" : "Ready to pick up"}
          count={ready.length}
        >
          {ready.map((order) => (
            <OrderCard key={order.id} order={order} aside={<Waiting since={order.paid_at} />}>
              <div className="grid grid-cols-[2fr_1fr] gap-2">
                <Button
                  disabled={isBusy(order.id)}
                  onClick={() => act(order.id, () => setOrderStatus(order.id, "done"))}
                >
                  {restaurant.handover === "table" ? "Served" : "Picked up"}
                </Button>
                <Button
                  look="secondary"
                  disabled={isBusy(order.id)}
                  onClick={() => act(order.id, () => setOrderStatus(order.id, "in_kitchen"))}
                >
                  Undo
                </Button>
              </div>
            </OrderCard>
          ))}
        </OrderSection>
      </StaffShell>
    </div>
  );
}

function Waiting({ since }: { since: string | null }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);
  const minutes = since ? Math.max(0, Math.floor((now - Date.parse(since)) / 60_000)) : 0;
  return <span className="font-semibold">{minutes === 0 ? "Just now" : `${minutes} min`}</span>;
}

/** Stops the kitchen's tablet from going to sleep. */
function useScreenAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    const keepAwake = async () => {
      if (document.visibilityState !== "visible") return;
      lock = await navigator.wakeLock?.request("screen").catch(() => undefined);
    };
    keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    return () => {
      document.removeEventListener("visibilitychange", keepAwake);
      lock?.release();
    };
  }, []);
}
