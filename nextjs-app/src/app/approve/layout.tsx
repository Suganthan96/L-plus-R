import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "L+R — Approve",
  description: "Approve or reject Calliope and Selene's rescue by voice and tap.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "L+R", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#0a0f1a", width: "device-width", initialScale: 1 };

export default function ApproveLayout({ children }: { children: React.ReactNode }) {
  return children;
}
