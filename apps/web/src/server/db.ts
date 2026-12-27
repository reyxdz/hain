import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./db.types";

const { NEXT_PUBLIC_SUPABASE_URL = "", SUPABASE_SECRET_KEY = "" } = process.env;

/** Skips Row Level Security. Every query must filter by the restaurant found from a table code, an order code or the owner's login. */
export const db = createClient<Database>(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});
