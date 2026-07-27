import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClubSync – Smart Club & Event Budget Management",
  description:
    "A modern dashboard for college clubs to manage members, events, budgets, expenses, sponsors, and reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
