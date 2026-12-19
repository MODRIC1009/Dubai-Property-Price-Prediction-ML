import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "UAE Property Atlas — A clearer view of home",
    template: "%s | UAE Property Atlas",
  },
  description:
    "Explore communities across all seven emirates, compare places to live, and understand the real costs of property ownership. Transparent evidence. Clearer decisions.",
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
