import { startTransition, useCallback, useEffect, useState } from "react";

/** Loads something for a screen, and keeps trying while there is no internet. */
export function useData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [hasFailed, setHasFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      const next = await load();
      setHasFailed(false);
      // A transition lets things slide into their new places.
      startTransition(() => setData(next));
    } catch {
      setHasFailed(true);
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!hasFailed) return;
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [hasFailed, reload]);

  const problem = hasFailed && "No internet. This page will load when you're back online.";
  return { data, setData, isLoaded: data !== undefined, reload, problem };
}
