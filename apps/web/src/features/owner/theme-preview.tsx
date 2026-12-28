import { darkTheme, lightTheme, type Theme } from "@hain/core";
import type { CSSProperties, ReactNode } from "react";
import { orderNumber } from "@/components/order-number";
import { buttonClass } from "@/components/ui/button";
import { MenuHeader } from "@/features/menu/menu-header";

type Props = {
  theme: Theme;
  name: string;
  logo?: string | null;
  cover?: string | null;
};

/** Small copies of the real screens, which follow every change right away. */
export function ThemePreview({ theme, name, logo, cover }: Props) {
  return (
    <section
      aria-label="Preview"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: lets a keyboard scroll it.
      tabIndex={0}
      className="-mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2"
      style={lightTheme(theme)}
    >
      <Phone title="Guest's menu">
        <MenuHeader name={name} tableLabel="7" logo={logo} cover={cover} />
        <div className="relative -mt-7 grow rounded-t-[1.75rem] bg-surface px-5 pt-3">
          <p className="flex gap-2 font-semibold">
            <span className="rounded-full bg-second px-5 py-2.5 text-on-second">Mains</span>
            <span className="rounded-full bg-ground px-5 py-2.5">Drinks</span>
          </p>
          <Dish name="Longsilog" price="₱220" photo="/samples/longsilog.jpg" />
          <Dish name="Lemonade" price="₱55" photo="/samples/lemonade.jpg" />
        </div>
        <p className="absolute inset-x-4 bottom-4 flex min-h-16 items-center gap-3 rounded-2xl bg-accent px-4 text-lg font-semibold text-on-accent shadow-xl">
          <span className="grid size-9 place-items-center rounded-full bg-mark text-on-mark">
            2
          </span>
          <span className="flex-1">View order</span>₱275
        </p>
      </Phone>

      <Phone title="Guest's order">
        <div className="bg-accent px-5 pt-8 pb-8 text-on-accent">
          <p className="text-lg">{name}, table 7</p>
          <p className="mt-6 text-8xl font-semibold tracking-tighter">{orderNumber(24)}</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight">We're making your order</p>
          <p className="mt-6 flex gap-2">
            <span className="h-2 flex-1 rounded-full bg-mark" />
            <span className="h-2 flex-1 rounded-full bg-on-accent/25" />
            <span className="h-2 flex-1 rounded-full bg-on-accent/25" />
          </p>
        </div>
        <div className="grid gap-4 p-5 text-lg">
          <p className="text-xl font-semibold">Your order</p>
          <p className="flex justify-between border-b border-line pb-4">
            Longsilog <span>₱220</span>
          </p>
          <p className="flex justify-between font-semibold">
            Total <span>₱220</span>
          </p>
        </div>
      </Phone>

      <Phone title="Cashier">
        <StaffTop name={name} current="Cashier" />
        <div className="grow bg-ground p-4">
          <Ticket aside="₱220">
            <span className={buttonClass()}>Mark as paid</span>
            <span className="grid grid-cols-2 gap-2">
              <span className={buttonClass("secondary")}>Discount</span>
              <span className={buttonClass("secondary")}>Cancel</span>
            </span>
          </Ticket>
        </div>
      </Phone>

      <Phone title="Kitchen" style={darkTheme(theme)}>
        <StaffTop name={name} current="Kitchen" />
        <div className="grow bg-ground p-4">
          <Ticket aside="2 min">
            <span className={buttonClass()}>Ready</span>
          </Ticket>
        </div>
      </Phone>
    </section>
  );
}

type PhoneProps = { title: string; style?: CSSProperties; children: ReactNode };

/** Drawn at full size, then made smaller, so it matches the real screen. */
function Phone({ title, style, children }: PhoneProps) {
  return (
    <figure className="shrink-0 snap-start">
      <div
        inert
        style={{ ...style, zoom: 0.5 }}
        className="relative flex h-[42rem] w-[23rem] flex-col overflow-hidden rounded-[2.25rem] border-8 border-[#1b1b1b] bg-surface text-ink"
      >
        {children}
      </div>
      <figcaption className="mt-2 text-center font-semibold">{title}</figcaption>
    </figure>
  );
}

function Dish({ name, price, photo }: { name: string; price: string; photo: string }) {
  return (
    <p className="flex items-center border-b border-line py-4 text-lg font-semibold">
      <span className="flex-1">
        {name}
        <span className="mt-2 block text-base">{price}</span>
      </span>
      {/* biome-ignore lint/performance/noImgElement: a small sample picture. */}
      <img src={photo} alt="" className="size-24 rounded-2xl object-cover" />
    </p>
  );
}

function StaffTop({ name, current }: { name: string; current: string }) {
  return (
    <div className="bg-surface p-4">
      <p className="mb-3 truncate text-soft">{name}</p>
      <p className="grid grid-cols-2 rounded-full bg-ground p-1 text-center font-semibold">
        {["Cashier", "Kitchen"].map((screen) => (
          <span
            key={screen}
            className={`rounded-full py-3 ${screen === current ? "bg-accent text-on-accent" : ""}`}
          >
            {screen}
          </span>
        ))}
      </p>
    </div>
  );
}

function Ticket({ aside, children }: { aside: string; children: ReactNode }) {
  return (
    <div className="grid gap-5 rounded-3xl bg-surface p-5">
      <p className="flex justify-between">
        <span>
          <span className="block text-5xl font-semibold tracking-tighter">{orderNumber(24)}</span>
          <span className="text-lg text-soft">Table 7</span>
        </span>
        <span className="text-2xl font-semibold">{aside}</span>
      </p>
      <p className="flex gap-3 text-xl font-semibold">
        <span className="min-w-7">1</span> Longsilog
      </p>
      <span className="grid gap-2">{children}</span>
    </div>
  );
}
