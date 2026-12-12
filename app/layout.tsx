import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOVA CRAFT — Good Days Start Here.",
  description: "A free KOVA CRAFT starter brand license and local-first street store manager.",
  applicationName: "KOVA CRAFT",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/kova-logo.png", apple: "/kova-logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
