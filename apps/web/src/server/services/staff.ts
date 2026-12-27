import "server-only";
import { z } from "zod";
import { db } from "../db";

/** Carries a message that is safe and helpful to show to the owner. */
class StaffError extends Error {}

const password = z.string().min(8).max(72);
export const newLoginSchema = z.object({
  email: z.email(),
  password,
  role: z.enum(["cashier", "kitchen"]),
});
export const newPasswordSchema = z.object({ password });

/** Runs an action for the restaurant owned by whoever sent the request, and answers it. */
export async function asOwner(
  request: Request,
  action: (restaurantId: string) => Promise<void>,
): Promise<Response> {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  const { data } = await db.auth.getUser(token ?? "");
  const { data: owner } = await db
    .from("memberships")
    .select("restaurant_id")
    .eq("user_id", data.user?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("role", "owner")
    .maybeSingle()
    .throwOnError();
  if (!owner) return Response.json({ message: "Only the owner can do this." }, { status: 403 });
  try {
    await action(owner.restaurant_id);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof StaffError) {
      return Response.json({ message: error.message }, { status: 409 });
    }
    if (error instanceof z.ZodError) {
      return Response.json(
        { message: "Please check the email, and use a password of 8 to 72 characters." },
        { status: 400 },
      );
    }
    throw error;
  }
}

export async function addLogin(
  restaurantId: string,
  { email, password, role }: z.infer<typeof newLoginSchema>,
) {
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error?.code === "email_exists") {
    throw new StaffError("That email already has a login. Please use a different one.");
  }
  failOnWeakPassword(error);
  if (!data.user) throw error;
  const membership = { user_id: data.user.id, restaurant_id: restaurantId, role };
  const { error: linkError } = await db.from("memberships").insert(membership);
  if (linkError) {
    // Without this, the email could never be used again.
    await db.auth.admin.deleteUser(data.user.id);
    throw linkError;
  }
}

export async function changePassword(restaurantId: string, userId: string, password: string) {
  await requireStaff(restaurantId, userId);
  const { error } = await db.auth.admin.updateUserById(userId, { password });
  failOnWeakPassword(error);
  if (error) throw error;
}

/** Takes effect right away: without a membership, the database shows them nothing. */
export async function removeLogin(restaurantId: string, userId: string) {
  await requireStaff(restaurantId, userId);
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) throw error;
}

/** Stops an owner from touching logins of other restaurants, or an owner's login. */
async function requireStaff(restaurantId: string, userId: string) {
  const { data } = await db
    .from("memberships")
    .select("user_id")
    .eq("restaurant_id", restaurantId)
    .eq("user_id", z.uuid().parse(userId))
    .neq("role", "owner")
    .maybeSingle()
    .throwOnError();
  if (!data) throw new StaffError("That login was already removed.");
}

function failOnWeakPassword(error: { code?: string } | null) {
  if (error?.code === "weak_password") {
    throw new StaffError("That password is too easy to guess. Please try a longer one.");
  }
}
