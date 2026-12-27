import { notFound } from "next/navigation";
import { getRestaurant } from "@/server/services/restaurants";

export async function GET(_: Request, { params }: RouteContext<"/r/[slug]/manifest.webmanifest">) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
  const path = `/r/${restaurant.slug}`;
  return Response.json(
    {
      id: path,
      name: restaurant.name,
      start_url: path,
      scope: path,
      display: "standalone",
      theme_color: restaurant.accent_color,
      background_color: restaurant.accent_color,
      icons: [{ src: `${path}/app-icon`, sizes: "512x512", type: "image/png" }],
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
