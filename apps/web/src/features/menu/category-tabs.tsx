"use client";

import { useEffect, useRef, useState } from "react";
import type { MenuCategory } from "@/server/services/restaurants";

export function CategoryTabs({ categories }: { categories: MenuCategory[] }) {
  const [currentId, setCurrentId] = useState(categories[0]?.id);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    // The current category is the one crossing a line just below the tabs.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setCurrentId(visible.target.id);
      },
      { rootMargin: "-25% 0px -74% 0px" },
    );
    for (const { id } of categories) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [categories]);

  useEffect(() => {
    const tab = nav.current?.querySelector<HTMLElement>(`[href="#${currentId}"]`);
    if (tab) nav.current?.scrollTo({ left: tab.offsetLeft - 20, behavior: "smooth" });
  }, [currentId]);

  return (
    <nav
      ref={nav}
      aria-label="Menu categories"
      className="sticky top-0 z-10 flex gap-2 overflow-x-auto rounded-t-[1.75rem] bg-white px-5 py-3 [scrollbar-width:none]"
    >
      {categories.map(({ id, name }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === currentId || undefined}
          onClick={(event) => {
            event.preventDefault();
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex min-h-11 shrink-0 items-center rounded-full bg-ground px-5 font-semibold transition-colors duration-200 aria-[current]:bg-accent aria-[current]:text-on-accent"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}
