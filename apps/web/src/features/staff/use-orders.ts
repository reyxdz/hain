import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { getOpenOrders, type StaffOrder, watchOrders } from "./api";

/** The restaurant's open orders, kept up to date, and a way to act on one of them. */
export function useOrders(restaurantId: string) {
  const [orders, setOrders] = useState<StaffOrder[]>();
  const [isOffline, setIsOffline] = useState(false);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [hasFailed, setHasFailed] = useState(false);
  const tap = useRef({ x: 0, y: 0 });
  const lastAct = useRef({ orderId: "", x: 0, y: 0, time: 0 });
  const latest = useRef({ request: 0, answered: 0, json: "" });

  const load = useCallback(async () => {
    const request = ++latest.current.request;
    try {
      const next = await getOpenOrders(restaurantId);
      if (request < latest.current.answered) return;
      latest.current.answered = request;
      setIsOffline(false);
      const json = JSON.stringify(next);
      if (json === latest.current.json) return;
      latest.current.json = json;
      // A transition lets the cards slide into their new places.
      startTransition(() => setOrders(next));
    } catch {
      if (request > latest.current.answered) setIsOffline(true);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
    const stopWatching = watchOrders(restaurantId, load);
    // In case a live update is missed.
    const timer = setInterval(load, 5000);
    window.addEventListener("online", load);
    return () => {
      stopWatching();
      clearInterval(timer);
      window.removeEventListener("online", load);
    };
  }, [restaurantId, load]);

  useEffect(() => {
    const remember = ({ clientX: x, clientY: y }: PointerEvent) => {
      tap.current = { x, y };
    };
    window.addEventListener("pointerdown", remember, true);
    return () => window.removeEventListener("pointerdown", remember, true);
  }, []);

  async function act(orderId: string, action: () => Promise<void>) {
    // When a card leaves, the next one takes its place under the finger. A double tap on
    // "Mark as paid" must not mark that one too.
    const { x, y } = tap.current;
    const last = lastAct.current;
    const isSameSpot = Math.hypot(x - last.x, y - last.y) < 40;
    if (orderId !== last.orderId && isSameSpot && Date.now() - last.time < 600) return;
    lastAct.current = { orderId, x, y, time: Date.now() };
    setBusyIds((ids) => [...ids, orderId]);
    setHasFailed(false);
    const worked = await action().then(
      () => true,
      () => false,
    );
    await load();
    setHasFailed(!worked);
    lastAct.current.time = Date.now();
    setBusyIds((ids) => ids.filter((id) => id !== orderId));
  }

  const problem = isOffline
    ? "No internet. New orders won't show until this device is back online."
    : hasFailed && "That didn't work. Please try again.";
  const isBusy = (orderId: string) => busyIds.includes(orderId);
  return { orders, isLoading: !orders, problem, isBusy, act };
}
