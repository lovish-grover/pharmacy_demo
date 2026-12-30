import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medora Pharmacy",
  description: "Find medicine availability, pharmacy hours and pharmacist details.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
