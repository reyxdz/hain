import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import { StaffGate } from "@/features/staff/staff-gate";

const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus" });

export const metadata: Metadata = { title: "Hain staff", robots: { index: false } };

export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <div className={marcellus.variable}>
      <StaffGate>{children}</StaffGate>
    </div>
  );
}
