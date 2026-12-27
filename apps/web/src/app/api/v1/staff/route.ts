import { addLogin, asOwner, newLoginSchema } from "@/server/services/staff";

export function POST(request: Request) {
  return asOwner(request, async (restaurantId) =>
    addLogin(restaurantId, newLoginSchema.parse(await request.json().catch(() => null))),
  );
}
