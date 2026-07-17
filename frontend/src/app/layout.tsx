import type { Metadata, Viewport } from "next";
import { Manrope, Fraunces } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { SiteShell } from "@/components/layout/SiteShell";
import { PwaRegister } from "@/components/layout/PwaRegister";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EduAz — Təhsil Dünyası",
    template: "%s | EduAz",
  },
  description:
    "Azərbaycan dilində təhsil bloqu, kurslar və məzmun idarəetmə platforması. Müəllimlər və şagirdlər üçün müasir öyrənmə məkanı.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "az_AZ",
    siteName: "EduAz — Təhsil Dünyası",
    title: "EduAz — Təhsil Dünyası",
    description: "Azərbaycan üçün müasir təhsil platforması",
  },
  twitter: {
    card: "summary_large_image",
    title: "EduAz — Təhsil Dünyası",
    description: "Azərbaycan dilində təhsil bloqu və CMS",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    types: {
      "application/rss+xml": "/api/rss",
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "EduAz",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0D9488" },
    { media: "(prefers-color-scheme: dark)", color: "#0f766e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" suppressHydrationWarning>
      <body className={`${manrope.variable} ${fraunces.variable} antialiased pb-20 md:pb-0`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <PwaRegister />
            <SiteShell>{children}</SiteShell>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
