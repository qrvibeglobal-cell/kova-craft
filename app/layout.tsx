import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOVA CRAFT — Good Days Start Here.",
  description: "The free KOVA CRAFT owner app for street-side businesses.",
  applicationName: "KOVA CRAFT",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "KOVA",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/kova-logo.png", type: "image/png" }],
    apple: [{ url: "/kova-logo.png", type: "image/png" }],
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": "KOVA",
  },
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
