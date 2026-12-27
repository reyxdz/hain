import { Marcellus } from "next/font/google";

/** For the Hain wordmark only. Guests at a restaurant never download it. */
export const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marcellus",
});
