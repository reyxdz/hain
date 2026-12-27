"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Props = { orderCode: string; version: string };

/**
 * Checks the order every few seconds while the guest is looking at it. The page itself only reloads
 * when something changed, so a lost connection never takes the order number off the screen.
 */
export function AutoRefresh({ orderCode, version }: Props) {
  const router = useRouter();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    async function check() {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch(`/api/v1/orders/${orderCode}`, { cache: "no-store" });
        const latest = await response.json();
        setIsOffline(false);
        if (response.ok && latest.version !== version) router.refresh();
      } catch {
        setIsOffline(true);
      }
    }
    const timer = setInterval(check, 4000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [router, orderCode, version]);

  return (
    isOffline && (
      <p role="status" className="animate-rise bg-ink px-5 py-3 text-center text-white">
        No internet. This page will update when you're back online.
      </p>
    )
  );
}
