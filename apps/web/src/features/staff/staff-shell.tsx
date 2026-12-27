"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HainLogo, HainMark } from "@/components/hain-logo";
import { Loading } from "@/components/ui/loading";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { supabase } from "./api";
import { SoldOutList } from "./sold-out-list";
import { useStaff } from "./staff-gate";

const link =
  "flex min-h-12 items-center rounded-full px-2 font-semibold transition-opacity duration-150 hover:opacity-70 sm:px-4 sm:text-lg";

type Props = { problem: string | false; isLoading?: boolean; children: ReactNode };

/** The bar on top of every staff screen. */
export function StaffShell({ problem, isLoading, children }: Props) {
  const { role, restaurant } = useStaff();
  const path = usePathname();
  const soldOut = useSheet<true>();
  const screens = [
    { href: "/staff/cashier", name: "Cashier" },
    { href: "/staff/kitchen", name: "Kitchen" },
    ...(role === "owner"
      ? [
          { href: "/staff/menu", name: "Menu" },
          { href: "/staff/tables", name: "Tables" },
          { href: "/staff/settings", name: "Settings" },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-ground text-ink print:bg-white">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-2 bg-surface px-4 py-2 sm:gap-x-4 sm:px-5 lg:py-3 print:hidden">
        <HainLogo className="text-2xl max-sm:hidden" />
        <HainMark className="size-7 sm:hidden" />
        <p className="min-w-24 flex-1 truncate text-soft">{restaurant.name}</p>
        {role !== "kitchen" && (
          <nav
            aria-label="Screens"
            className="order-last flex w-full rounded-full bg-ground p-1 min-[400px]:gap-1 lg:order-none lg:w-auto"
          >
            {screens.map(({ href, name }) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className="flex min-h-12 flex-1 items-center justify-center rounded-full px-1 text-sm font-semibold transition-colors duration-200 aria-[current]:bg-accent aria-[current]:text-on-accent min-[400px]:px-2 min-[400px]:text-base sm:px-5 sm:text-lg"
              >
                {name}
              </Link>
            ))}
          </nav>
        )}
        <div className="flex">
          <button type="button" onClick={() => soldOut.open(true)} className={link}>
            Sold out
          </button>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className={`${link} text-soft`}
          >
            Sign out
          </button>
        </div>
      </header>
      {problem && (
        <p
          role="alert"
          className="bg-red-700 px-5 py-3 text-center text-lg font-semibold text-white"
        >
          {problem}
        </p>
      )}
      <main className="p-4 sm:p-5 print:p-0">{isLoading ? <Loading /> : children}</main>
      <Sheet label="Sold out" isOpen={soldOut.isOpen} onClose={soldOut.close}>
        {soldOut.value && <SoldOutList key={soldOut.key} />}
      </Sheet>
    </div>
  );
}

type SectionProps = { title: string; count: number; empty?: string; children: ReactNode };

/** A titled group of order cards. Without an `empty` message, it hides when there are none. */
export function OrderSection({ title, count, empty, children }: SectionProps) {
  if (count === 0 && !empty) return null;
  return (
    <section className="mb-8">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">
        {title} {count > 0 && <span className="text-soft">{count}</span>}
      </h1>
      {count === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-line p-10 text-center text-lg text-soft">
          {empty}
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] items-start gap-4">
          {children}
        </ul>
      )}
    </section>
  );
}
