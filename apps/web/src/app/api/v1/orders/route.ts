import { OrderError, orderRequestSchema } from "@hain/core";
import { placeOrder } from "@/server/services/orders";

export async function POST(request: Request) {
  const order = orderRequestSchema.safeParse(await request.json().catch(() => null));
  if (!order.success) {
    return Response.json({ message: "Please check your order and try again." }, { status: 400 });
  }
  try {
    return Response.json({ nextPath: await placeOrder(order.data) }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) {
      return Response.json({ message: error.message }, { status: 409 });
    }
    throw error;
  }
}
