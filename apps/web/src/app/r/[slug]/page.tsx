import { ScanPrompt } from "@/components/scan-prompt";
import { getRestaurant } from "@/server/services/restaurants";

/** Opens from the home screen icon. It never remembers a table, since guests may sit elsewhere. */
export default async function RestaurantPage({ params }: PageProps<"/r/[slug]">) {
  const restaurant = await getRestaurant((await params).slug);
  return restaurant && <ScanPrompt name={restaurant.name} />;
}
