import type { Metadata } from "next";
import { SetupGate } from "@/features/owner/setup-gate";
import { StaffGate } from "@/features/staff/staff-gate";
import { marcellus } from "../fonts";

export const metadata: Metadata = { title: "Hain staff", robots: { index: false } };

export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <div className={marcellus.variable}>
      <StaffGate>
        <SetupGate>{children}</SetupGate>
      </StaffGate>
    </div>
  );
}
