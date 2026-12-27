import { photoUrl } from "@/components/photo-url";
import { RestaurantLogo } from "@/components/restaurant-logo";
import { ScanPrompt } from "@/components/scan-prompt";
import { getRestaurant } from "@/server/services/restaurants";

/** Opens from the home screen icon. It never remembers a table, since guests may sit elsewhere. */
export default async function RestaurantPage({ params }: PageProps<"/r/[slug]">) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) return null;
  const { name, logo_path } = restaurant;
  return (
    <ScanPrompt title={name} logo={logo_path && <RestaurantLogo src={photoUrl(logo_path)} />} />
  );
}
