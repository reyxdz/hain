"use client";

import { useEffect, useState } from "react";
import { ErrorNote } from "@/components/ui/error-note";
import { Loading } from "@/components/ui/loading";
import { getMenuItems, setSoldOut } from "./api";
import { useStaff } from "./staff-gate";

export function SoldOutList() {
  const { restaurant } = useStaff();
  const [items, setItems] = useState<Awaited<ReturnType<typeof getMenuItems>>>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    getMenuItems(restaurant.id)
      .then(setItems)
      .catch(() => setHasFailed(true));
  }, [restaurant.id]);

  async function toggle(id: string, isSoldOut: boolean) {
    const show = (value: boolean) =>
      setItems((current) =>
        current?.map((item) => (item.id === id ? { ...item, is_sold_out: value } : item)),
      );
    show(isSoldOut);
    setHasFailed(false);
    await setSoldOut(id, isSoldOut).catch(() => {
      show(!isSoldOut);
      setHasFailed(true);
    });
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-semibold tracking-tight">Sold out</h2>
      <p className="mt-1 text-lg text-soft">
        Turn on what you've run out of. Guests can't order it.
      </p>
      <div className="mt-4">
        <ErrorNote>
          {hasFailed ? "That didn't work. Check the internet and try again." : ""}
        </ErrorNote>
      </div>
      {!items && !hasFailed && <Loading />}
      <ul>
        {items?.map(({ id, name, is_sold_out }) => (
          <li key={id}>
            <label className="flex min-h-16 items-center gap-4 border-b border-line text-lg font-semibold">
              <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
              <input
                type="checkbox"
                role="switch"
                aria-checked={is_sold_out}
                checked={is_sold_out}
                onChange={(event) => toggle(id, event.target.checked)}
                className="h-8 w-14 shrink-0 cursor-pointer appearance-none rounded-full bg-line p-1 transition-colors duration-200 before:block before:size-6 before:rounded-full before:bg-white before:transition-transform before:duration-200 checked:bg-accent checked:before:translate-x-6"
              />
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
