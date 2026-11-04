import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedBackground from "@/components/AnimatedBackground";
import PwaRegister from "@/components/PwaRegister";

export const viewport: Viewport = {
  themeColor: "#080c14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "VPstore - Toko Software & Aplikasi Digital Siap Pakai",
  description:
    "Pusat penjualan software dan aplikasi komputer maupun mobile siap pakai dengan pembayaran QRIS, konfirmasi WhatsApp instan, dan pengiriman otomatis ke Google Drive.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VPstore Admin",
  },
  keywords: [
    "VPstore",
    "jual software",
    "aplikasi siap pakai",
    "software kasir",
    "aplikasi klinik",
    "toko online mobile",
    "pembayaran qris",
    "google drive",
  ],
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <head>
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="min-h-screen bg-[#080c14] text-slate-100 antialiased selection:bg-brand-500 selection:text-white">
        {/* PWA Service Worker & Install Handler */}
        <PwaRegister />

        {/* Animated Cybernetic & Aurora Ambient Background */}
        <AnimatedBackground />

        <div className="relative min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
