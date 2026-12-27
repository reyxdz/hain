import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { getOpenOrders, type StaffOrder, watchOrders } from "./api";

/** The restaurant's open orders, kept up to date, and a way to act on one of them. */
export function useOrders(restaurantId: string) {
  const [orders, setOrders] = useState<StaffOrder[]>();
  const [isOffline, setIsOffline] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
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

  /** Returns whether it worked. */
  async function act(orderId: string, action: () => Promise<void>) {
    setBusyId(orderId);
    setHasFailed(false);
    const worked = await action().then(
      () => true,
      () => false,
    );
    await load();
    setHasFailed(!worked);
    setBusyId("");
    return worked;
  }

  const problem = isOffline
    ? "No internet. New orders won't show until this device is back online."
    : hasFailed && "That didn't work. Please try again.";
  return { orders, problem, busyId, act };
}
