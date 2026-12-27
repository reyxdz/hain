import type { Metadata } from "next";
import { Onest } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  title: "Hain",
  description: "Scan the QR code on your table to order.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
