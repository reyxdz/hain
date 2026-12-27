import { notFound } from "next/navigation";
import { z } from "zod";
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
      logoPath={restaurant.logo_path}
      tableLabel={table.label}
      tableCode={tableCode}
      categories={await getMenu(restaurant.id)}
      acceptsOnlinePayment={acceptsOnlinePayment}
    />
  );
}
