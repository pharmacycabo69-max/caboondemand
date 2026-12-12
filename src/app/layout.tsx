import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Tracking } from "@/components/Tracking";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CartProvider } from "@/components/store/CartProvider";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { MobileNav } from "@/components/store/MobileNav";
import { CartToast } from "@/components/store/CartToast";
import { WhatsAppFloat } from "@/components/store/WhatsAppFloat";
import { site } from "@/config/site";
import { store } from "@/config/store";
import { departmentHrefs, searchProducts } from "@/lib/catalog";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

const storeDescription =
  "Groceries, alcohol, pharmacy, flowers, cakes and restaurant food delivered to your villa, hotel or yacht in Cabo San Lucas and San José del Cabo.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Cabo On Demand | Delivery in Cabo San Lucas & San José del Cabo", template: "%s | Cabo On Demand" },
  description: storeDescription,
  openGraph: {
    title: "Cabo On Demand | Delivery in Cabo, to your villa",
    description: storeDescription,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_US",
    images: [{ url: "/photos/og.jpg", width: 1200, height: 630, alt: "Cabo On Demand delivery in Los Cabos" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  // Search Console / Bing ownership tags, set in Vercel (GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION).
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
};

export const viewport: Viewport = { themeColor: "#0F2341" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="antialiased">
        <CartProvider>
          <Header deptHrefs={departmentHrefs()} showMeatCuts={searchProducts({ category: store.meatCategory, page: 1, pageSize: 1 }).total > 0} />
          <div className="pb-safe">
            {children}
            <Footer />
          </div>
          <MobileNav />
          <WhatsAppFloat />
          <CartToast />
        </CartProvider>
        <Tracking />
        <ConsentBanner />
      </body>
    </html>
  );
}
