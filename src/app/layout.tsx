import type { Metadata } from "next";
import { ClientProviders } from "@/components/providers/ClientProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "جريدة الآفاق",
  description: "جريدة الآفاق - أخبار الكويت والعالم",
  openGraph: {
    title: "جريدة الآفاق",
    description: "جريدة الآفاق",
    url: "https://www.alafaq.com",
    type: "website",
    locale: "ar_SA",
    siteName: "جريدة الآفاق",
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
