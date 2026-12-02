import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FleekFooter, FleekHeader } from "./chrome";
import { FleekAssistant } from "./assistant/fleek-assistant";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fleek | Vintage Wholesale Marketplace",
  description: "Browse wholesale vintage and secondhand inventory.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <FleekHeader />
        <main id="main">{children}</main>
        <FleekFooter />
        <FleekAssistant />
      </body>
    </html>
  );
}
