import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JellyFolio — Find the hidden value in your Jellycat collection",
  description:
    "Search any Jellycat plush and see its current market value based on real eBay sales data.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`h-full ${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-full flex flex-col bg-warm-50 text-warm-900 selection:bg-warm-500/20 selection:text-warm-900">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <footer className="mt-20 border-t border-warm-200/80 bg-warm-100/60">
          <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-warm-700">
            <div className="flex items-center gap-2">
              <span className="font-serif font-semibold text-sm text-warm-900">
                JellyFolio
              </span>
              <span className="text-warm-300">·</span>
              <span>Independent Jellycat Secondary Market Index</span>
            </div>
            <p className="text-warm-700/80">
              Data from verified eBay sold listings · Not affiliated with Jellycat Limited
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
