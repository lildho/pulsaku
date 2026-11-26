import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "material-symbols/outlined.css";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PulsaKu",
  description: "Beli pulsa dan paket data prabayar dengan mudah.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans text-body-md">
        {children}
      </body>
    </html>
  );
}
