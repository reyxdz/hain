import { z } from "zod";
import { getOrderVersion } from "@/server/services/orders";

/** Tells a waiting guest's phone whether anything about its order changed. */
export async function GET(_: Request, { params }: RouteContext<"/api/v1/orders/[orderCode]">) {
  const code = z.uuid().safeParse((await params).orderCode);
  const version = code.success ? await getOrderVersion(code.data) : null;
  return Response.json({ version }, { status: version ? 200 : 404 });
}
