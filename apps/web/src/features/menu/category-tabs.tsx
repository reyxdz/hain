"use client";

import { useEffect, useRef, useState } from "react";
import type { MenuCategory } from "@/server/services/restaurants";

const scrollBehavior = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export function CategoryTabs({ categories }: { categories: MenuCategory[] }) {
  const [currentId, setCurrentId] = useState(categories[0]?.id);
  const nav = useRef<HTMLElement>(null);
  // While the page glides to a tapped category, the ones it passes don't light up.
  const glidingUntil = useRef(0);

  useEffect(() => {
    function update() {
      if (Date.now() < glidingUntil.current) return;
      const isAtEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      const passed = categories.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) < 120,
      );
      setCurrentId((isAtEnd ? categories : passed).at(-1)?.id ?? categories[0]?.id);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [categories]);

  useEffect(() => {
    const tab = nav.current?.querySelector<HTMLElement>(`[href="#${currentId}"]`);
    if (tab) nav.current?.scrollTo({ left: tab.offsetLeft - 20, behavior: scrollBehavior() });
  }, [currentId]);

  if (categories.length < 2) return null;
  return (
    <nav
      ref={nav}
      aria-label="Menu categories"
      className="sticky top-0 z-10 flex gap-2 overflow-x-auto rounded-t-[1.75rem] bg-surface px-5 py-3 [scrollbar-width:none]"
    >
      {categories.map(({ id, name }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === currentId || undefined}
          onClick={(event) => {
            event.preventDefault();
            glidingUntil.current = Date.now() + 1000;
            setCurrentId(id);
            document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
          }}
          className="flex min-h-11 shrink-0 items-center rounded-full bg-ground px-5 font-semibold transition-colors duration-200 aria-[current]:bg-accent aria-[current]:text-on-accent"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}
