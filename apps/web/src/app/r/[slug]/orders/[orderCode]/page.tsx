import { formatPeso } from "@hain/core";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { orderNumber } from "@/components/order-number";
import { tableName } from "@/components/table-name";
import { buttonClass } from "@/components/ui/button";
import { AutoRefresh } from "@/features/orders/auto-refresh";
import { ChangeOrder } from "@/features/orders/change-order";
import { RememberOrder } from "@/features/orders/last-order";
import { orderMessage } from "@/features/orders/order-message";
import { paymentPath } from "@/server/payments";
import { getOrder, orderVersion } from "@/server/services/orders";
import { getRestaurant } from "@/server/services/restaurants";

const optionsSchema = z.array(z.object({ id: z.string(), name: z.string() }));
const steps = ["in_kitchen", "ready", "done"] as const;

export default async function OrderPage({ params }: PageProps<"/r/[slug]/orders/[orderCode]">) {
  const { slug, orderCode } = await params;
  const restaurant = await getRestaurant(slug);
  const order =
    restaurant && z.uuid().safeParse(orderCode).success
      ? await getOrder(restaurant.id, orderCode)
      : null;
  if (!restaurant || !order) notFound();

  const { title, detail } = orderMessage(order, restaurant.handover);
  const isFinal = order.status === "done" || (order.status === "cancelled" && !order.refund_needed);
  const path = `/r/${slug}/orders/${orderCode}`;
  const mustPayOnline = order.status === "awaiting_payment" && order.payment_method === "online";
  const stepsDone = (steps as readonly string[]).indexOf(order.status) + 1;

  return (
    <main className="flex min-h-dvh flex-col">
      <RememberOrder slug={slug} path={path} number={order.number} isFinal={isFinal} />
      {!isFinal && <AutoRefresh orderCode={orderCode} version={orderVersion(order)} />}
      <header className="bg-accent pt-[max(2rem,env(safe-area-inset-top))] pb-8 text-on-accent">
        <div className="mx-auto max-w-[30rem] px-5">
          <p className="text-lg">
            {restaurant.name}, {tableName(order.table_label, "table")}
          </p>
          <div key={order.status} className="animate-rise" aria-live="polite">
            <p className="mt-8 text-8xl font-semibold tracking-tighter">
              {orderNumber(order.number)}
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-lg">{detail}</p>
          </div>
          {stepsDone > 0 && (
            <div aria-hidden="true" className="mt-8 flex gap-2">
              {steps.map((step, index) => (
                <span
                  key={step}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-on-accent/25"
                >
                  <span
                    className="block h-full origin-left rounded-full bg-on-accent transition-transform duration-300"
                    style={{ transform: `scaleX(${index < stepsDone ? 1 : 0})` }}
                  />
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <section className="mx-auto w-full max-w-[30rem] flex-1 px-5 py-6">
        <h2 className="text-xl font-semibold">Your order</h2>
        <ul className="mt-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-3 border-b border-line py-3 text-lg">
              <span className="w-7 font-semibold">{item.quantity}</span>
              <span className="min-w-0 flex-1 wrap-anywhere">
                {item.name}
                <span className="block text-base text-soft">
                  {[...optionsSchema.parse(item.options).map(({ name }) => name), item.note]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <span>{formatPeso(item.unit_price_centavos * item.quantity)}</span>
            </li>
          ))}
        </ul>
        {order.discount_centavos > 0 && (
          <p className="flex justify-between pt-4 text-lg">
            Senior or PWD discount
            <span>−{formatPeso(order.discount_centavos)}</span>
          </p>
        )}
        <p className="flex justify-between py-4 text-xl font-semibold">
          Total <span>{formatPeso(order.total_centavos)}</span>
        </p>
        <p className="text-soft">This is not an official invoice. Ask our staff if you need one.</p>
      </section>

      <footer className="sticky bottom-0 mx-auto grid w-full max-w-[30rem] gap-3 bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {mustPayOnline && (
          <Link href={paymentPath(path)} className={buttonClass()}>
            Pay {formatPeso(order.total_centavos)}
          </Link>
        )}
        {order.status === "awaiting_payment" ? (
          <ChangeOrder
            slug={slug}
            orderCode={orderCode}
            tableCode={order.table.code}
            wantsDiscount={order.wants_discount}
            items={order.items.map((item) => ({
              menuItemId: item.menu_item_id ?? item.id,
              optionIds: optionsSchema.parse(item.options).map(({ id }) => id),
              quantity: item.quantity,
              note: item.note,
            }))}
          />
        ) : (
          <Link href={`/r/${slug}/t/${order.table.code}`} className={buttonClass("secondary")}>
            Order something else
          </Link>
        )}
      </footer>
    </main>
  );
}
