import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pakistan Salary Tax Calculator 2025-26 | FBR Slabs",
  description:
    "Free Pakistan salary tax calculator for Tax Year 2025-26. Enter your monthly or annual salary and instantly see your FBR income tax, monthly deduction, take-home pay and a full slab-by-slab breakdown — based on the Finance Act 2025.",
  keywords: ["Pakistan salary tax calculator", "FBR tax slabs 2025-26", "income tax Pakistan", "take home pay Pakistan", "Finance Act 2025"],
  openGraph: {
    title: "Pakistan Salary Tax Calculator 2025-26",
    description: "How much tax will FBR deduct from your salary? Find your take-home pay in seconds.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
