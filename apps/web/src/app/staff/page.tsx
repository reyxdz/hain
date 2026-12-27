"use client";

import { redirect } from "next/navigation";
import { useStaff } from "@/features/staff/staff-gate";

/** Sends each person to the screen they use most. */
export default function StaffPage() {
  redirect(useStaff().role === "kitchen" ? "/staff/kitchen" : "/staff/cashier");
}
