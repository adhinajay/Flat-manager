import type { Metadata, Viewport } from "next";
import "./globals.css";

const serif={variable:""};
const sans={variable:""};

export const metadata: Metadata = {
  title: "FlatEase",
  description: "Manage rooms, shops, tenants and monthly rent",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "FlatEase", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#12241a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
