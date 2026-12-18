import type { Metadata } from "next";
import { Anton, Geist } from "next/font/google";
import { headers } from "next/headers";

import "./globals.css";

export const instant = false;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton-family",
});

export const metadata: Metadata = {
  title: {
    default: "Ron Depot",
    template: "%s · Ron Depot",
  },
  description: "Ron Depot | Almacén de Bebidas",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const localeHeader = (await headers()).get("x-next-intl-locale");
  const lang = localeHeader === "en" ? "en" : "es";

  return (
    <html lang={lang} className={`${geistSans.variable} ${anton.variable} boot-loading h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <noscript>
          <style>{`[data-boot-loader]{display:none!important}html.boot-loading,html.boot-loading body{background-color:var(--background)}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
