import { notFound } from "next/navigation";
import { z } from "zod";
import { photoUrl } from "@/components/photo-url";
import { Menu } from "@/features/menu/menu";
import { acceptsOnlinePayment } from "@/server/payments";
import { getMenu, getRestaurant, getTable } from "@/server/services/restaurants";

export default async function TablePage({ params }: PageProps<"/r/[slug]/t/[tableCode]">) {
  const { slug, tableCode } = await params;
  const [restaurant, table] = await Promise.all([
    getRestaurant(slug),
    z.uuid().safeParse(tableCode).success ? getTable(tableCode) : null,
  ]);
  if (!restaurant || table?.restaurant.id !== restaurant.id) notFound();

  return (
    <Menu
      slug={slug}
      restaurantName={restaurant.name}
      logo={restaurant.logo_path && photoUrl(restaurant.logo_path)}
      cover={restaurant.cover_path && photoUrl(restaurant.cover_path)}
      tableLabel={table.label}
      tableCode={tableCode}
      categories={await getMenu(restaurant.id)}
      acceptsOnlinePayment={acceptsOnlinePayment}
    />
  );
}
