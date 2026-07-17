import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "TədrisPlan — Dərs cədvəli platforması",
  description: "Ümumi təhsil müəssisələri üçün dərs cədvəli idarəetmə platforması",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="az">
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
