import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { textColorOn } from "@/components/text-color-on";
import { getRestaurant } from "@/server/services/restaurants";

/** The home screen icon: the restaurant's logo, or its first letter. */
export async function GET(_: Request, { params }: RouteContext<"/r/[slug]/app-icon">) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
  const { name, logo_url, accent_color } = restaurant;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        fontSize: 300,
        background: accent_color,
        color: textColorOn(accent_color),
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/image does not work inside generated images. */}
      {logo_url ? <img src={logo_url} alt="" width={360} /> : name[0]}
    </div>,
    { width: 512, height: 512 },
  );
}
