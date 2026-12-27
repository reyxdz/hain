import type { Metadata } from "next";
import { StaffGate } from "@/features/staff/staff-gate";
import { marcellus } from "../fonts";

export const metadata: Metadata = { title: "Hain staff", robots: { index: false } };

export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <div className={marcellus.variable}>
      <StaffGate>{children}</StaffGate>
    </div>
  );
}
