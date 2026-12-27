import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { textColorOn } from "@/components/text-color-on";
import { getRestaurant } from "@/server/services/restaurants";

export async function generateMetadata({ params }: LayoutProps<"/r/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = (await getRestaurant(slug))?.name;
  return {
    title: name,
    manifest: `/r/${slug}/manifest.webmanifest`,
    icons: { icon: `/r/${slug}/app-icon`, apple: `/r/${slug}/app-icon` },
    appleWebApp: { capable: true, title: name },
    // Table and order links are private to the guests holding them.
    robots: { index: false },
    referrer: "no-referrer",
  };
}

export async function generateViewport({ params }: LayoutProps<"/r/[slug]">): Promise<Viewport> {
  const restaurant = await getRestaurant((await params).slug);
  return { themeColor: restaurant?.accent_color, viewportFit: "cover" };
}

export default async function RestaurantLayout({ children, params }: LayoutProps<"/r/[slug]">) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
  const accent = restaurant.accent_color;
  return (
    <div style={{ "--accent": accent, "--on-accent": textColorOn(accent) } as CSSProperties}>
      {children}
    </div>
  );
}
