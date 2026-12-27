"use client";

import { redirect } from "next/navigation";
import { useStaff } from "@/features/staff/staff-gate";

/** Keeps other staff on their own screens. The database is what actually blocks them. */
export default function OwnerLayout({ children }: LayoutProps<"/staff">) {
  if (useStaff().role !== "owner") redirect("/staff");
  return children;
}
