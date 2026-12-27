import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { textColorOn } from "@/components/text-color-on";
import { getLogo, getRestaurant } from "@/server/services/restaurants";

/** The home screen icon: the restaurant's logo, or its first letter. */
export async function GET(_: Request, { params }: RouteContext<"/r/[slug]/app-icon">) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
  const { name, logo_path, accent_color } = restaurant;
  const logo = await getLogo(logo_path);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        fontSize: 300,
        background: logo ? "#ffffff" : accent_color,
        color: textColorOn(accent_color),
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/image does not work inside generated images. */}
      {logo ? <img src={logo} alt="" width={380} height={380} /> : name[0]}
    </div>,
    // Without this, a new logo would take a year to show up.
    { width: 512, height: 512, headers: { "cache-control": "public, max-age=3600" } },
  );
}
