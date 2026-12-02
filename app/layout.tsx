import { type Metadata } from "next";
import { type ReactNode } from "react";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lotroom | Wholesale Vintage",
  description: "Explore and compare secondhand wholesale bundles by quantity, condition, and price.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
