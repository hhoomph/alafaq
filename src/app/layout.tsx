import type { Metadata } from "next";
import { ClientProviders } from "@/components/providers/ClientProviders";
import "./globals.css";

const siteUrl = new URL("https://www.alafaq.com");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "جريدة الآفاق",
    template: "%s - جريدة الآفاق",
  },
  description: "جريدة الآفاق - أخبار الكويت والعالم",
  openGraph: {
    title: "جريدة الآفاق",
    description: "جريدة الآفاق - أخبار الكويت والعالم",
    url: "https://www.alafaq.com",
    siteName: "جريدة الآفاق",
    type: "website",
    locale: "ar_SA",
  },
  twitter: {
    card: "summary",
    title: "جريدة الآفاق",
    description: "جريدة الآفاق - أخبار الكويت والعالم",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
