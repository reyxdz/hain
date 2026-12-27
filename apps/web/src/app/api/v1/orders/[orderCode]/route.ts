import { z } from "zod";
import { cancelUnpaidOrder, getOrderVersion } from "@/server/services/orders";

/** Tells a waiting guest's phone whether anything about its order changed. */
export async function GET(_: Request, { params }: RouteContext<"/api/v1/orders/[orderCode]">) {
  const code = z.uuid().safeParse((await params).orderCode);
  const version = code.success ? await getOrderVersion(code.data) : null;
  return Response.json({ version }, { status: version ? 200 : 404 });
}

/** Takes back an order that isn't paid yet. */
export async function DELETE(_: Request, { params }: RouteContext<"/api/v1/orders/[orderCode]">) {
  const code = z.uuid().safeParse((await params).orderCode);
  if (code.success && (await cancelUnpaidOrder(code.data))) return Response.json({});
  return Response.json(
    { message: "This order is already paid, so it can't be changed. Please ask our staff." },
    { status: 409 },
  );
}
