import { asOwner, changePassword, newPasswordSchema, removeLogin } from "@/server/services/staff";

type Context = RouteContext<"/api/v1/staff/[userId]">;

export function PATCH(request: Request, { params }: Context) {
  return asOwner(request, async (restaurantId) => {
    const { password } = newPasswordSchema.parse(await request.json().catch(() => null));
    await changePassword(restaurantId, (await params).userId, password);
  });
}

export function DELETE(request: Request, { params }: Context) {
  return asOwner(request, async (restaurantId) => removeLogin(restaurantId, (await params).userId));
}
