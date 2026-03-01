import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/shared/Sidebar";
import Header from "@/components/shared/Header";
import ClientProviders from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Antigravity Dynamic Face AI",
    template: "%s | Antigravity Face AI",
  },
  description: "AI destekli medikal estetik klinik karar destek platformu — Dr. Müjde Ocak",
  keywords: ["medikal estetik", "yüz analizi", "botoks", "dolgu", "klinik karar destek"],
  robots: { index: false, follow: false }, // Clinical app — no indexing
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <div className="app-shell">
          <Sidebar />
          <div className="app-main">
            <Header />
            <ClientProviders>
              {children}
            </ClientProviders>
          </div>
        </div>
      </body>
    </html>
  );
}
