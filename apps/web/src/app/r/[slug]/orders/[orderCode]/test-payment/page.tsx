import { formatPeso } from "@hain/core";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { Button, buttonClass } from "@/components/ui/button";
import { acceptsOnlinePayment } from "@/server/payments";
import { confirmPayment, getOrder } from "@/server/services/orders";
import { getRestaurant } from "@/server/services/restaurants";

async function findOrder(slug: string, orderCode: string) {
  const restaurant = await getRestaurant(slug);
  if (!acceptsOnlinePayment || !restaurant || !z.uuid().safeParse(orderCode).success) return null;
  return getOrder(restaurant.id, orderCode);
}

/** Stands in for a real payment provider during development. */
export default async function TestPaymentPage({
  params,
}: PageProps<"/r/[slug]/orders/[orderCode]/test-payment">) {
  const { slug, orderCode } = await params;
  const orderPath = `/r/${slug}/orders/${orderCode}`;

  async function pay() {
    "use server";
    const order = await findOrder(slug, orderCode);
    if (order?.status === "awaiting_payment") await confirmPayment(order.id);
    redirect(orderPath);
  }

  const order = await findOrder(slug, orderCode);
  if (!order) notFound();
  if (order.status !== "awaiting_payment") redirect(orderPath);

  return (
    <main className="mx-auto grid min-h-dvh max-w-[30rem] animate-rise content-center gap-3 p-6 text-center">
      <p className="text-lg text-soft">Test payment. No real money moves.</p>
      <p className="mb-8 text-6xl font-semibold tracking-tight tabular-nums">
        {formatPeso(order.total_centavos)}
      </p>
      <form action={pay}>
        <Button type="submit">Pay now</Button>
      </form>
      <Link href={orderPath} className={buttonClass("secondary")}>
        Go back
      </Link>
    </main>
  );
}
